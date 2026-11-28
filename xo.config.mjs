/*
 * SPDX-FileCopyrightText: 2025 Cas Dijkman
 *
 * SPDX-License-Identifier: GPL-3.0-only
 */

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
