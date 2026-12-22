// Forge API mock for node:test. @forge/api is CJS; its default export is a
// shared mutable object, so patching `api.asUser` here affects every src
// module that calls asUserContext()/api.asUser() at runtime.
import api from '@forge/api';

const ORIGINAL_AS_USER = api.asUser;

/** Forge-shaped response: { ok, status, json(), text() }. */
export function res(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
    text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
  };
}

export const ok = (body) => res(200, body);
export const errRes = (status, body = {}) => res(status, body);
export const notFound = () => res(404, { errorMessages: ['not found'] });

/**
 * Install a fake asUser context.
 * @param {object} routes
 * @param {(url:string, opts:object)=>Response} [routes.jira]
 * @param {(url:string, opts:object)=>Response} [routes.confluence]
 * @param {(query:string, variables:object, op:string)=>Response} [routes.twg]
 * Unrouted calls default to a 404/500 so tests fail loudly, not silently.
 */
export function installForge(routes = {}) {
  const asUser = {
    requestJira: (route, opts) =>
      routes.jira
        ? routes.jira(String(route?.value ?? route), opts || {})
        : res(404, { errorMessages: ['unmocked requestJira'] }),
    requestConfluence: (route, opts) =>
      routes.confluence
        ? routes.confluence(String(route?.value ?? route), opts || {})
        : res(404, { message: { translation: 'unmocked requestConfluence' } }),
    requestTeamworkGraph: (query, variables, operationName) =>
      routes.twg
        ? routes.twg(query, variables, operationName)
        : res(500, { errors: [{ message: 'unmocked requestTeamworkGraph' }] }),
  };
  api.asUser = () => asUser;
  return asUser;
}

export function restoreForge() {
  api.asUser = ORIGINAL_AS_USER;
}

/** Parse the `jql`/`cql` query param out of a captured REST URL. */
export function jqlParam(url) {
  return new URL(`https://test.invalid${url}`).searchParams.get('jql');
}
export function cqlParam(url) {
  return new URL(`https://test.invalid${url}`).searchParams.get('cql');
}
