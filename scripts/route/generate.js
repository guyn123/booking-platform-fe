import fs from 'fs';
import path from 'path';

const appDir = 'src/app';

const getRoles = dirPath => {
  const filePath = path.join(dirPath, '_roles.ts');
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const roleRegex = /EAccountRole\.[\w\d_]+/g;
    const matches = content.match(roleRegex);
    return matches;
  }
  return [];
};

function walkDir(dirPath) {
  let routes = [];
  const config = {
    path: dirPath.replace(appDir, '').replace(/\/\(.+\)/, ''),
    roles: [],
    children: [],
  };
  config.roles = getRoles(dirPath);

  if (!config.path) config.path = '/';
  routes.push(config);

  const paths = fs.readdirSync(dirPath);

  let hasPage = false;
  if (paths.includes('page.tsx')) {
    hasPage = true;
  }

  paths.forEach(_path => {
    const childPath = path.join(dirPath, _path);
    const stats = fs.statSync(childPath);
    if (stats.isDirectory()) {
      const [childRoutes, childHasPage] = walkDir(childPath);
      if (childHasPage) {
        hasPage = true;
        if (_path.startsWith('(') && _path.endsWith(')')) {
          const flattendChildren = childRoutes
            .flatMap(routeConfig => routeConfig.children)
            ?.filter(Boolean);
          if (flattendChildren) {
            config.children = config.children.concat(flattendChildren);
          }
        } else if (childRoutes) {
          config.children = config.children.concat(childRoutes);
        }
      }
    }
  });

  if (config.children.length === 0) {
    delete config.children;
  }

  if (config.roles.length === 0) {
    delete config.roles;
  }

  return [routes, hasPage];
}

function main() {
  const [config] = walkDir(appDir);
  const routesString = JSON.stringify(config[0].children, null, 2).replace(
    /\"(EAccountRole\.[\w\d_]+|path|children|roles)\"/g,
    '$1',
  );
  const configPath = 'src/config/routes.ts';
  const content = `
import { EAccountRole } from '@/types/common';

export interface IRouteConfig {
  path: string;
  roles?: EAccountRole[];
  children?: IRouteConfig[];
}

export const routeConfig: IRouteConfig[] = ${routesString};`;
  fs.writeFileSync(configPath, content, 'utf-8');
}

main();
