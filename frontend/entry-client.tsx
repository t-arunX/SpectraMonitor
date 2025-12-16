import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { MqttProvider } from './components/logsComponents/MqttClient';
import './index.css';

ReactDOM.hydrateRoot(
    document.getElementById('root') as HTMLElement,
    <MqttProvider>
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </MqttProvider>
);
