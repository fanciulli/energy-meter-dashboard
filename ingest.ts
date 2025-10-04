const inMemoryStoreClass = require('./store.ts')
const inMemoryStore = new inMemoryStoreClass()

const TYPE_STATUS: string = "NotifyStatus"
const TYPE_FULL_STATUS: string = "NotifyFullStatus"

const FIELD_SOURCE: string = "src"
const FIELD_METHOD: string = "method"
const FIELD_PARAMS: string = "params"
const FIELD_ACT_POWER: string = "act_power"
const FIELD_APOWER: string = "apower"

const emRegex: RegExp = /^(em|pm)\d:\d$/

module.exports = function (socket, request): void {
    socket.on('message', async (message: string) => {
        const messageJson = JSON.parse(message)
        //request.log.info(messageJson)

        const source: string = messageJson[FIELD_SOURCE]
        const messageType: string = messageJson[FIELD_METHOD]
        if (source && (messageType === TYPE_FULL_STATUS || messageType === TYPE_STATUS)) {
            const params = messageJson[FIELD_PARAMS]

            if (params) {
                const keys: string[] = Object.keys(params)

                for (const key of keys) {
                    if (key.match(emRegex)) {
                        const meter = params[key]
                        if (meter) {
                            let currentPower: number = 0
                            if (FIELD_ACT_POWER in meter) {
                                currentPower = meter[FIELD_ACT_POWER]
                            } else if (FIELD_APOWER in meter) {
                                currentPower = meter[FIELD_APOWER]
                            }

                            const store_key = `${source}_${key}`
                            await inMemoryStore.store(store_key, currentPower)
                            request.log.info(`Current Power for ${store_key}: ${currentPower}W`)
                        }
                    }
                }
            }
        }

        request.log.info(`Current Total Power ${inMemoryStore.getPowerData()}W`)
    })
}