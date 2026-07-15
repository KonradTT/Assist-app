import { getConfig } from '../config'

/*
  Loads the Assist chat component from the Test environment using the
  Assist API's bootstrap endpoint (Scripts/GetScripts). The returned script
  resolves the current content-hashed component assets from the CDN, adds an
  <eco-assist-trigger-icon> to the container and mounts <eco-assist> on the
  document body.
*/
export function loadAssist(containerSelector: string): void {
  if (document.querySelector('eco-assist')) {
    return
  }

  const { apiBaseUrl, organisationId } = getConfig()
  if (!organisationId || organisationId.startsWith('REPLACE_WITH')) {
    return
  }
  const product = 'platform'

  const script = document.createElement('script')
  script.src = `${apiBaseUrl}/Scripts/GetScripts/${encodeURIComponent(
    containerSelector,
  )}/${organisationId}/${product}`
  document.head.appendChild(script)
}
