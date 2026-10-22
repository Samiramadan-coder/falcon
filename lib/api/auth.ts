import type {
  ForgotPasswordValues,
  ResetPasswordValues,
  SignInValues,
  SignUpValues,
} from "@/lib/validations/auth";

// Placeholders until the backend endpoints are ready. Each one resolves after
// a short delay so loading states can be seen; throw an Error from here to
// show its message as the form's error.

const simulateRequest = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 800));

export async function signIn(values: SignInValues): Promise<void> {
  // TODO: call the sign-in endpoint and store the session.
  void values;
  await simulateRequest();
}

export async function signUp(values: SignUpValues): Promise<void> {
  // TODO: call the register endpoint.
  void values;
  await simulateRequest();
}

export async function requestPasswordReset(
  values: ForgotPasswordValues,
): Promise<void> {
  // TODO: call the forgot-password endpoint.
  void values;
  await simulateRequest();
}

export async function resetPassword(
  values: ResetPasswordValues & { token: string },
): Promise<void> {
  // TODO: call the reset-password endpoint.
  void values;
  await simulateRequest();
}
