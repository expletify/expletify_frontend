import { useTheme } from './hooks';
import AppRouter from 'App.router';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { LoadingProvider } from '@context/loaderContext';

const queryClient = new QueryClient();

function App() {
  const { theme } = useTheme();

  // const switchTheme = () => {
  // //   setTheme((prevTheme) => (prevTheme === 'theme-light' ? 'theme-dark' : 'theme-light'));
  // // };

  return (
    <LoadingProvider>
      <QueryClientProvider client={queryClient}>
        {/* <Icon
          icon={RiExchange2Line}
          title="Switch Theme"
          size={20}
          onClick={switchTheme}
          className={`absolute top-3 right-5 flex items-center`}
        /> */}
        <div
          className={`${theme} flex justify-center items-center bg-skin-theme text-skin-theme`}
          style={{ minHeight: '100vh' }}
        >
          <AppRouter />
        </div>
        <Toaster />
      </QueryClientProvider>
    </LoadingProvider>
  );
}

export default App;
