# CloudFront Function for SPA routes, copied from platform-assist's
# tofu/cloudfront-functions.tf pattern.
resource "aws_cloudfront_function" "spa_redirect" {
  name    = "${var.project_name}-spa-redirect"
  runtime = "cloudfront-js-2.0"
  comment = "Redirects SPA routes to index.html"
  publish = true
  code    = file("${path.module}/cloudfront-functions/spa-redirect.js")
}

resource "aws_cloudfront_origin_access_control" "frontend" {
  name                              = "${var.project_name}-frontend-oac"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_distribution" "frontend" {
  enabled             = true
  comment             = "CloudFront distribution for ${var.project_name} frontend"
  default_root_object = "index.html"
  is_ipv6_enabled     = true
  price_class         = "PriceClass_100"

  origin {
    domain_name              = aws_s3_bucket.frontend.bucket_regional_domain_name
    origin_id                = "s3-frontend"
    origin_access_control_id = aws_cloudfront_origin_access_control.frontend.id
  }

  default_cache_behavior {
    target_origin_id       = "s3-frontend"
    viewer_protocol_policy = "redirect-to-https"
    allowed_methods        = ["GET", "HEAD", "OPTIONS"]
    cached_methods         = ["GET", "HEAD"]
    cache_policy_id        = "4135ea2d-6df8-44a3-9df3-4b5a84be39ad" # Managed-CachingDisabled

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.spa_redirect.arn
    }
  }

  # SPA fallback, mirroring platform-assist's custom_error_responses:
  # unknown paths (S3 403/404) serve index.html with a 200.
  custom_error_response {
    error_code         = 403
    response_code      = 200
    response_page_path = "/index.html"
  }

  custom_error_response {
    error_code         = 404
    response_code      = 200
    response_page_path = "/index.html"
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  # Default *.cloudfront.net certificate — HTTPS without a custom domain.
  viewer_certificate {
    cloudfront_default_certificate = true
  }
}
