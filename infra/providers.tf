terraform {
  required_version = ">= 1.6.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

# workloads-shared-dev (828495835374), eu-west-1 — the same region
# platform-assist uses for its Test environment. CloudFront distributions
# and functions are global, so no us-east-1 provider is needed; only an ACM
# certificate would require us-east-1, and the default *.cloudfront.net
# domain needs none.
provider "aws" {
  region              = "eu-west-1"
  allowed_account_ids = ["828495835374"]
}
