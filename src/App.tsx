import { Navbar } from './face/layout/Navbar';
import { AppRouter } from './routes/AppRouter';
import './face/index.css';
import './App.css';

function App() {
    return (
        <div className="app">
            <Navbar />
            <main className="app__content">
                <AppRouter />
            </main>
        </div>
    );
}

export default App;
