import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';

const message = (text) => `${text} (.claude/rules/arquitetura.md)`;

const forbidDatabaseContractOutsideData = {
  group: ['**/database.types', '**/database.types.ts'],
  message: message('Só a camada data/ conhece o contrato do banco'),
};

const forbidEnvironmentOutsideData = {
  group: ['**/environments/**', '**/environment', '**/environment.*'],
  message: message('Só a camada data/ conhece a URL do Supabase'),
};

const forbidHttpClient = {
  group: ['@angular/common/http'],
  message: message('HTTP só na camada data/'),
};

const forbidLayer = (layer, why) => ({
  group: [`**/${layer}`, `**/${layer}/**`],
  message: message(why),
});

const restrictImports = (...patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
});

const nonDeterministicDomainSyntax = [
  {
    selector: "CallExpression[callee.object.name='Date'][callee.property.name='now']",
    message: message('O domínio não lê o relógio: o now entra por parâmetro'),
  },
  {
    selector: "NewExpression[callee.name='Date'][arguments.length=0]",
    message: message('O domínio não lê o relógio: o now entra por parâmetro'),
  },
  {
    selector: "CallExpression[callee.object.name='Math'][callee.property.name='random']",
    message: message('O domínio não sorteia: o sorteio entra por parâmetro'),
  },
];

const nodeGlobals = {
  console: 'readonly',
  process: 'readonly',
  URL: 'readonly',
};

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/.angular/**',
      '**/coverage/**',
      '**/node_modules/**',
      '.claude/**',
      'packages/shared/src/database.types.ts',
    ],
  },
  {
    files: ['**/*.{js,mjs}'],
    extends: [eslint.configs.recommended],
    languageOptions: { globals: nodeGlobals },
  },
  {
    files: ['**/*.ts'],
    extends: [eslint.configs.recommended, tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
    },
  },
  {
    files: ['apps/web/**/*.ts'],
    extends: [angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix: 'ckm', style: 'camelCase' }],
      '@angular-eslint/component-selector': ['error', { type: 'element', prefix: 'ckm', style: 'kebab-case' }],
      '@angular-eslint/prefer-on-push-component-change-detection': 'error',
    },
  },
  {
    files: ['apps/web/src/app/app.config.ts'],
    rules: {
      '@typescript-eslint/no-unsafe-class-instance-assignment': 'off',
    },
  },
  {
    files: ['**/*.ts'],
    rules: {
      complexity: ['error', 10],
      'max-depth': ['error', 3],
      'max-params': ['error', 3],
    },
  },
  {
    files: ['packages/shared/src/**/*.ts'],
    rules: {
      ...restrictImports(
        { group: ['@angular/*', 'rxjs', 'rxjs/*'], message: message('O domínio não conhece framework nem stream') },
        { group: ['**/apps/**'], message: message('O domínio não importa nada do app') },
        {
          group: ['**/database.types', '**/database.types.ts'],
          message: message('O domínio não importa o contrato do banco'),
        },
      ),
      'no-restricted-syntax': ['error', ...nonDeterministicDomainSyntax],
    },
  },
  {
    files: ['apps/web/src/app/ui/**/*.ts'],
    rules: restrictImports(
      forbidLayer('data', 'A UI nunca importa data/'),
      forbidLayer('state', 'A UI nunca importa state/'),
      forbidLayer('features', 'A UI nunca importa features/'),
      forbidLayer('layout', 'A UI nunca importa layout/'),
      forbidHttpClient,
      forbidDatabaseContractOutsideData,
      forbidEnvironmentOutsideData,
    ),
  },
  {
    files: ['apps/web/src/app/features/**/*.ts', 'apps/web/src/app/layout/**/*.ts'],
    rules: restrictImports(
      forbidLayer('data', 'A tela passa pela store, nunca importa data/'),
      forbidHttpClient,
      forbidDatabaseContractOutsideData,
      forbidEnvironmentOutsideData,
    ),
  },
  {
    files: ['apps/web/src/app/state/**/*.ts'],
    rules: restrictImports(
      forbidLayer('features', 'O estado não importa features/'),
      forbidLayer('layout', 'O estado não importa layout/'),
      forbidLayer('ui', 'O estado não importa ui/'),
      forbidDatabaseContractOutsideData,
      forbidEnvironmentOutsideData,
    ),
  },
  {
    files: ['apps/web/src/app/data/**/*.ts'],
    rules: restrictImports(
      forbidLayer('state', 'Os dados não importam state/'),
      forbidLayer('features', 'Os dados não importam features/'),
      forbidLayer('layout', 'Os dados não importam layout/'),
      forbidLayer('ui', 'Os dados não importam ui/'),
    ),
  },
  {
    files: ['apps/web/src/*.ts', 'apps/web/src/app/*.ts', 'apps/web/e2e/**/*.ts', 'playwright.config.ts'],
    rules: restrictImports(forbidDatabaseContractOutsideData, forbidEnvironmentOutsideData),
  },
  {
    files: ['apps/web/**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
  },
);
