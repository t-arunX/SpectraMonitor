import ReactDOMServer from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { MqttProvider } from './components/logsComponents/MqttClient';

export function render(url: string) {
    return ReactDOMServer.renderToString(
        <MqttProvider>
            <StaticRouter location={url}>
                <App />
            </StaticRouter>
        </MqttProvider>
    );
}
