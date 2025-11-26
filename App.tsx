import React from 'react';
import { QuotationBuilder } from './components/QuotationBuilder';

const App: React.FC = () => {
  return (
    <div className="antialiased text-gray-800">
      <QuotationBuilder />
    </div>
  );
};

export default App;