variable "project_name" {
  description = "Name prefix for all resources"
  type        = string
  default     = "assist-app"
}

variable "bucket_name" {
  description = "Globally unique S3 bucket name for the built SPA"
  type        = string
  default     = "assist-app-konrad-tomkow-frontend"
}
