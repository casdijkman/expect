/**
	@type {import('xo').FlatXoConfig}
*/
const config = [
  {
    space: 2,
    prettier: 'compat',
  },
  {
    ignores: ['dist'],
  },
  {
    rules: {
      '@typescript-eslint/strict-boolean-expressions': 'off',
    },
  },
];

export default config;
