import ReactDOM from 'react-dom/client';
import App from './App';
import { MqttProvider } from './components/logsComponents/MqttClient';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);

root.render(
  <MqttProvider>
    <App />
  </MqttProvider>
);