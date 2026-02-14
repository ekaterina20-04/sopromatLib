import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { Layout } from '@/widgets/Layout';
import { CalculatorPage } from '@/pages/calculator';
import { TheoryPage } from '@/pages/theory';
import { ScenariosPage } from '@/pages/scenarios';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <CalculatorPage /> },
      { path: 'calculator', element: <CalculatorPage /> },
      { path: 'theory', element: <TheoryPage /> },
      { path: 'scenarios', element: <ScenariosPage /> },
    ],
  },
]);

export function Router(): JSX.Element {
  return <RouterProvider router={router} />;
}
