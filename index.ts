const fastify = require('fastify')

const app = fastify({ logger: true })

app.register(require('@fastify/websocket'))
app.register(async function (rootApp) {
    rootApp.get('/ingest', { websocket: true }, require('./ingest.ts'))
})

app.listen({ port: 3000, host: '0.0.0.0' })