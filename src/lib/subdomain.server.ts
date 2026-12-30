import { classify, SUFFIX, type Status } from "./subdomain";

/** `name` must already have passed nameProblem(): it becomes part of the host. */
export async function probeSubdomain(name: string): Promise<Status> {
  try {
    const response = await fetch(`https://${name}${SUFFIX}/`, {
      method: "HEAD",
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
    });
    return classify({
      status: response.status,
      serveError: response.headers.get("x-lovable-serve-error"),
      location: response.headers.get("location"),
      deploymentId: response.headers.get("x-deployment-id"),
    });
  } catch (error) {
    console.error(`Could not check ${name}${SUFFIX}`, error);
    return "unknown";
  }
}
