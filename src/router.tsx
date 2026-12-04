import { createBrowserRouter, type RouteObject } from 'react-router';
import { Loading } from './components';
import { Layout } from './layouts';
import { createGuitarAction, guitarLoader, guitarsLoader } from './loaders';
import { GuitarDetail, Home, NewGuitar, NotFound, RouteError } from './pages';

/** The routes of GuitarLA: a layout with the header and footer, and its pages. */
export const routes: RouteObject[] = [
  {
    Component: Layout,
    ErrorBoundary: RouteError,
    children: [
      {
        index: true,
        Component: Home,
        loader: guitarsLoader,
        HydrateFallback: Loading,
      },
      {
        path: 'guitars/new',
        Component: NewGuitar,
        action: createGuitarAction,
      },
      { path: 'guitars/:id', Component: GuitarDetail, loader: guitarLoader },
      { path: '*', Component: NotFound },
    ],
  },
];

// basename follows Vite's base, so every route and <Link> works under /<repo>/.
export const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL,
});
