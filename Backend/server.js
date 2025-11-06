import { initializeApp } from "./app.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {

    try {
        const app = await initializeApp();
        const server = app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
            console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`Health check: http://localhost:${PORT}/api/health`);
        });

        // Graceful shutdown
        const shutdown = async (signal) => {
            console.log(`\n${signal} received, shutting down gracefully...`);

            server.close(async () => {
                console.log('HTTP server closed');
                const { disconnectDatabase } = await import('./config/database.js');
                await disconnectDatabase();

                console.log('Database disconnected');
                process.exit(0);
            });

            setTimeout(() => {
                console.error('Forcing shutdown after timeout');
                process.exit(1);
            }, 1000);
        };

        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));

    } catch (error) {
        console.error("Failed to start server: ", error);
        process.exit(1);
    }
};

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});

startServer();
