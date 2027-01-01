import qs from 'qs';

import { dashboardLink } from '../src/dashboard-links';

const parse = (url : string) => qs.parse(url.split('?')[1] || '');

describe('dashboardLink', () => {
  it('links to the bare dashboard when there is no query', () => {
    expect(dashboardLink({})).toEqual('/dashboard');
    expect(dashboardLink(undefined)).toEqual('/dashboard');
  });

  it('keeps the current filter when changing the sort', () => {
    const url = dashboardLink({ type: 'stapler' }, { $sort: { createdAt: 1 } });
    expect(parse(url)).toEqual({ type: 'stapler', $sort: { createdAt: '1' } });
  });

  it('keeps the current sort when adding a filter', () => {
    const url = dashboardLink({ $sort: { id: '1' } }, { correlator: 'abc' });
    expect(parse(url)).toEqual({ $sort: { id: '1' }, correlator: 'abc' });
  });

  it('replaces the sort instead of adding a second sort column', () => {
    const url = dashboardLink({ $sort: { id: '-1' } }, { $sort: { createdAt: -1 } });
    expect(parse(url)).toEqual({ $sort: { createdAt: '-1' } });
  });

  it('replaces an existing value for the same filter', () => {
    const url = dashboardLink({ type: 'old', correlator: 'abc' }, { type: 'new' });
    expect(parse(url)).toEqual({ type: 'new', correlator: 'abc' });
  });

  it('removes a key whose change is null or undefined', () => {
    const url = dashboardLink({ type: 'stapler', correlator: 'abc' }, { type: null, correlator: undefined });
    expect(url).toEqual('/dashboard');
  });

  it('keeps the filter and sort when paging', () => {
    const url = dashboardLink(
      { type: 'stapler', $sort: { id: '-1' }, id: { $lt: '50' } },
      { id: { $lt: 25 } });
    expect(parse(url)).toEqual({ type: 'stapler', $sort: { id: '-1' }, id: { $lt: '25' } });
  });

  it('starts from the first page when the filter or sort changes', () => {
    const current = { type: 'stapler', id: { $lt: '50' } };
    expect(parse(dashboardLink(current, { type: 'other' }))).toEqual({ type: 'other' });
    expect(parse(dashboardLink(current, { $sort: { id: 1 } })))
      .toEqual({ type: 'stapler', $sort: { id: '1' } });
  });

  it('keeps an id filter that is not a paging cursor', () => {
    const url = dashboardLink({ id: { $gt: '10' } }, { type: 'stapler' });
    expect(parse(url)).toEqual({ id: { $gt: '10' }, type: 'stapler' });
  });

  it('round-trips list filters in the format the sanitizer accepts', () => {
    const url = dashboardLink({ type: { $in: ['a', 'b'] } }, { $sort: { id: 1 } });
    expect(parse(url)).toEqual({ type: { $in: ['a', 'b'] }, $sort: { id: '1' } });
  });

  it('encodes values so they cannot break out of the query string', () => {
    const url = dashboardLink({}, { correlator: 'a&type=x#frag' });
    expect(url).not.toContain('#');
    expect(parse(url)).toEqual({ correlator: 'a&type=x#frag' });
  });

  it('does not modify its arguments', () => {
    const current = { type: 'stapler', id: { $lt: '50' } };
    const changes = { type: null };
    dashboardLink(current, changes);
    expect(current).toEqual({ type: 'stapler', id: { $lt: '50' } });
    expect(changes).toEqual({ type: null });
  });
});
