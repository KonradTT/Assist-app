# Assist-app hosting (S3 + CloudFront)

Infrastructure for hosting the built SPA in **workloads-shared-dev
(828495835374)**, region `eu-west-1` (same as platform-assist's Test
environment), behind CloudFront's default `*.cloudfront.net` domain —
HTTPS with no custom certificate.

Patterns borrowed from `platform-assist/tofu/cloudfront-distribution.tf`
and `tofu/cloudfront-functions/spa-redirect.js`:

- private S3 bucket, readable only by CloudFront via Origin Access Control
- SPA fallback: S3 403/404 → `/index.html` with HTTP 200
- viewer-request CloudFront Function rewriting extension-less paths
  (e.g. `/oidc-callback`) to `/index.html`

## Deploy (needs AWS credentials for 828495835374)

```sh
cd infra
tofu init
tofu plan
tofu apply

# Build and upload the app
cd ..
npm run build
aws s3 sync dist/ "s3://$(cd infra && tofu output -raw bucket_name)" --delete
aws cloudfront create-invalidation \
  --distribution-id "$(cd infra && tofu output -raw distribution_id)" \
  --paths "/*"

echo "https://$(cd infra && tofu output -raw cloudfront_domain_name)"
```

Note: state is local (no backend block). Fine for a personal exercise;
add an S3 backend if this ever becomes shared.

## Post-deploy wiring — REQUIRED or the hosted app will not work

With `https://<dist-id>.cloudfront.net` in hand:

1. **EcoID redirect URI** — add
   `https://<dist-id>.cloudfront.net/oidc-callback`
   to the EcoID Test client's registered redirect URIs
   (otherwise login fails with invalid_client after authentication).
2. **Assist API CORS** — add `https://<dist-id>.cloudfront.net`
   to the Test Assist API's allowed domains
   (otherwise the chat panel's API calls are blocked by CORS).
