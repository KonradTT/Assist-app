import {
  User,
  UserManager,
  WebStorageStateStore,
  type UserManagerSettings,
} from "oidc-client-ts";
import type { AppConfig } from "../config";

export default class AuthService {
  settings: UserManagerSettings;
  userManager: UserManager;

  constructor(config: Pick<AppConfig, "authUrl" | "authClientId">) {
    this.settings = {
      authority: config.authUrl,
      client_id: config.authClientId,
      redirect_uri: `${globalThis.location.origin}/oidc-callback`,
      post_logout_redirect_uri: config.authUrl,
      response_type: "code",
      scope: "openid profile email ecoonline:api",
      automaticSilentRenew: true,
      userStore: new WebStorageStateStore(),
      loadUserInfo: true,
    };
    this.userManager = new UserManager(this.settings);
  }

  // Redirects the user to the authentication server's login page
  public signInRedirect() {
    return this.userManager.signinRedirect();
  }

  // Receives the tokens and user data after authentication
  public signInCallback() {
    return this.userManager.signinCallback();
  }

  /*
    Signals to the authentication server that the user is ending their session
    and redirects the user to the login page
  */
  public logout(): Promise<void> {
    return this.userManager.signoutRedirect({
      extraQueryParams: {
        client_id: this.settings.client_id,
      },
    });
  }

  /*
    Allows access to the logged in user data stored in the storage
    of the oidc-client-ts library
  */
  public getUser(): Promise<User | null> {
    return this.userManager.getUser();
  }

  async getAccessToken() {
    return this.getUser().then((user) => user?.access_token);
  }
}
