import { mount } from '@vue/test-utils';
import TerminalColorPre from '../../etc/js/components/widgets/terminal-color-pre.vue';
import QueryPlan from '../../etc/js/components/pages/queries/query-plan.vue';

const escPlan =
  '\x1b[0;49m 1. [\x1b[0;37m 0\x1b[0;49m, \x1b[0;32m 2\x1b[0;49m]  and          ' +
  '\x1b[0;32m$\x1b[0;49m[\x1b[0;32mthis\x1b[0;49m]          (\x1b[0;34mPosition\x1b[0;49m)\n' +
  '   \x1b[0;37mOptimized out (trivial query)\n';

const legacyPlan = escPlan.replaceAll('\x1b', '[');

function spans(wrapper) {
  return wrapper.findAll('span').map((s) => [s.classes()[0], s.text()]);
}

describe('terminal-color-pre', () => {
  test('renders escape sequence color codes', () => {
    const wrapper = mount(TerminalColorPre, { props: { text: escPlan } });
    expect(wrapper.text()).not.toContain('\x1b');
    expect(wrapper.text()).not.toContain('[0;');
    expect(spans(wrapper)).toEqual([
      ['terminal-color-49', '1. ['],
      ['terminal-color-37', '0'],
      ['terminal-color-49', ','],
      ['terminal-color-32', '2'],
      ['terminal-color-49', ']  and'],
      ['terminal-color-32', '$'],
      ['terminal-color-49', '['],
      ['terminal-color-32', 'this'],
      ['terminal-color-49', ']          ('],
      ['terminal-color-34', 'Position'],
      ['terminal-color-49', ')'],
      ['terminal-color-49', ''],
      ['terminal-color-37', 'Optimized out (trivial query)']
    ]);
  });

  test('renders legacy color codes the same as escape sequences', () => {
    const esc = mount(TerminalColorPre, { props: { text: escPlan } });
    const legacy = mount(TerminalColorPre, { props: { text: legacyPlan } });
    expect(legacy.html()).toBe(esc.html());
  });

  test('keeps text before the first color code', () => {
    const wrapper = mount(TerminalColorPre, { props: { text: 'plain \x1b[0;32mgreen' } });
    expect(spans(wrapper)).toEqual([[undefined, 'plain'], ['terminal-color-32', 'green']]);
  });

  test('keeps literal brackets that are not color codes', () => {
    const wrapper = mount(TerminalColorPre, { props: { text: '[[x] [0;\x1b[0;32m[a]' } });
    expect(wrapper.text()).toBe('[[x] [0;[a]');
  });
});

describe('query-plan', () => {
  const global = { components: { 'terminal-color-pre': TerminalColorPre } };

  test('renders plan colors for current and legacy formats', () => {
    for (const plan of [escPlan, legacyPlan]) {
      const wrapper = mount(QueryPlan, { props: { result: { query_plan: plan } }, global });
      expect(wrapper.text()).toContain('Optimized out (trivial query)');
      expect(wrapper.text()).not.toContain('[0;');
      expect(wrapper.find('span.terminal-color-34').text()).toBe('Position');
    }
  });

  test('shows a placeholder without a plan', () => {
    const wrapper = mount(QueryPlan, { props: { result: {} }, global });
    expect(wrapper.text()).toBe('Plan not available');
  });
});
