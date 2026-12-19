/*
 * Builds the links on /dashboard so that they refine the current view instead
 * of replacing it: clicking a sort arrow keeps the type/correlator filter,
 * clicking a type keeps the sort, and "Next" keeps both.
 */

import qs from 'qs';

export const DASHBOARD_PATH = '/dashboard';

/*
 * The "Next" link pages with id[$lt]=<last id shown>. That cursor only makes
 * sense for the view it was taken from, so any link that changes something
 * else (a filter or the sort) starts again from the first page.
 */
const CURSOR_KEY = 'id';

const isPlainObject = (value : any) : boolean => {
  return (value !== null) && (typeof value === 'object') && !Array.isArray(value);
};

const isCursor = (value : any) : boolean => {
  return isPlainObject(value)
    && Object.keys(value).length === 1
    && Object.prototype.hasOwnProperty.call(value, '$lt');
};

/**
 * Return the /dashboard URL for the current query with `changes` applied.
 *
 * Each top-level key in `changes` replaces that key in the query as a whole
 * (so `{ $sort: { createdAt: 1 } }` replaces the previous sort rather than
 * adding a second sort column); a `null` or `undefined` value removes the key.
 * Unless `changes` sets `id` itself, an id[$lt] paging cursor is dropped.
 *
 * Neither argument is modified.
 */
export function dashboardLink(query : any, changes : { [key : string] : any } = {}) : string {
  const next : { [key : string] : any } = Object.assign({}, isPlainObject(query) ? query : {});

  if (!Object.prototype.hasOwnProperty.call(changes, CURSOR_KEY) && isCursor(next[CURSOR_KEY])) {
    delete next[CURSOR_KEY];
  }

  for (const key of Object.keys(changes)) {
    const value = changes[key];
    if (value === null || value === undefined) {
      delete next[key];
    } else {
      next[key] = value;
    }
  }

  const search = qs.stringify(next, { arrayFormat: 'brackets' });
  return search ? `${DASHBOARD_PATH}?${search}` : DASHBOARD_PATH;
}

export default dashboardLink;
