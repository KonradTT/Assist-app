// CloudFront Function - SPA Redirect
// Serves the SPA's index.html for client-side routes (e.g. /oidc-callback),
// following the pattern in platform-assist's tofu/cloudfront-functions/spa-redirect.js.

function handler(event) {
    var request = event.request;
    var uri = request.uri;

    // Only rewrite requests that don't request a file (e.g., no "." in last segment)
    if (!uri.includes('.') && !uri.endsWith('/')) {
        request.uri = '/index.html';
    }

    return request;
}
