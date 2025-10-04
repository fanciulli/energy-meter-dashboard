module.exports = class InMemoryPowerStore {
    private static instance: InMemoryPowerStore;

    private powerData: Map<string, number> = new Map()
    private latestRestTimestamp: number = Date.now()

    private resetPowerDataEvery: number = 60 * 1000 // 5 seconds

    private async cleanPowerData(): Promise<void> {
        const now = Date.now()
        const elapsedTime: number = now - this.latestRestTimestamp
        if (elapsedTime > this.resetPowerDataEvery) {
            this.powerData.clear()
            this.latestRestTimestamp = now

            const url: string = process.env.HEARTBEAT_URL || ""
            await fetch(url)
        }
    }

    async store(source: string, power: number): Promise<void> {
        await this.cleanPowerData()
        this.powerData.set(source, power)
    }

    getPowerData(): number {
        let totalPower: number = 0
        for (const value of this.powerData.values()) {
            totalPower += value
        }

        return totalPower
    }
}