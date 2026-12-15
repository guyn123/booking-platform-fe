const { pascalCase } = require('@figma-export/utils');
const fs = require('fs');

const iconFolderPath = './src/components/icons';

if (fs.existsSync(iconFolderPath)) {
  fs.rmSync(iconFolderPath, { recursive: true });
}

const seen = new Set();

module.exports = {
  commands: [
    [
      'components',
      {
        fileId: 'Zh6lypTCifKCUkBO9Y6YUT',
        filterComponent: component => {
          // Only allow names that start with 'Icon'
          if (!component.name.startsWith('Icon')) return false;

          // Deduplicate by component name
          if (seen.has(component.name)) return false;

          seen.add(component.name);
          return true;
        },
        onlyFromPages: ['✏️  Design System'],
        outputters: [
          require('@figma-export/output-components-as-svgr').default({
            output: './src/components/icons',
            getFileExtension: () => '.tsx',
            getDirname: () => '.',
            getExportTemplate: options => {
              const reactComponentName = pascalCase(options.basename);
              return `export {default as ${reactComponentName}} from "./${reactComponentName}";`;
            },
            getSvgrConfig: () => ({
              typescript: true,
              icon: true,
              expandProps: 'end',
              plugins: [
                '@svgr/plugin-svgo',
                '@svgr/plugin-jsx',
                '@svgr/plugin-prettier',
              ],
              replaceAttrValues: {
                '#000': 'currentColor',
              },
              template: (
                { componentName, props, jsx, exports },
                { tpl },
              ) => tpl`
              import React from 'react';
              import {IconWrapper} from "../common/IconWrapper";
              import {IconWrapperProps} from "../common/IconWrapper/types";
              ${'\n'}
              function ${componentName}(allProps: IconWrapperProps): React.ReactElement {
                const { svgProps: props, ...restProps } = allProps;
                return <IconWrapper icon={${jsx}} {...restProps} />;
              }
              ${'\n'}
              ${exports}
            `,
            }),
          }),
        ],
      },
    ],
  ],
};
