output "cloudfront_domain_name" {
  description = "Hosted app URL host — https://<this value>"
  value       = aws_cloudfront_distribution.frontend.domain_name
}

output "bucket_name" {
  description = "S3 bucket to sync the built app into"
  value       = aws_s3_bucket.frontend.bucket
}

output "distribution_id" {
  description = "CloudFront distribution id (for cache invalidation)"
  value       = aws_cloudfront_distribution.frontend.id
}
