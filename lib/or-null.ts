import { unstable_rethrow } from "next/navigation";

// For numbers a page can do without: null instead of an error if they fail
// to load.
export const orNull = <T>(promise: Promise<T>) =>
  promise.catch((error) => {
    unstable_rethrow(error);
    return null;
  });
