import mqtt from 'mqtt';

const MQTT_BROKER = 'wss://dustboy-wss-bridge.laris.workers.dev/mqtt';
const BASE_TOPIC = 'oracle-race';

class MQTTManager {
    constructor() {
        this.client = null;
        this.callbacks = {
            onMessage: null,
            onConnect: null,
            onDisconnect: null,
        };
        this.playerId = Math.random().toString(36).substring(2, 9);
    }

    connect(name, color) {
        this.client = mqtt.connect(MQTT_BROKER, {
            clientId: `race_${this.playerId}`,
            will: {
                topic: `${BASE_TOPIC}/leave/${this.playerId}`,
                payload: JSON.stringify({ id: this.playerId, name }),
                qos: 0,
                retain: false,
            },
        });

        this.client.on('connect', () => {
            console.log('Connected to MQTT');
            this.client.subscribe(`${BASE_TOPIC}/#`);

            // Announce join
            this.publishJoin(name, color);

            if (this.callbacks.onConnect) this.callbacks.onConnect();
        });

        this.client.on('message', (topic, message) => {
            if (this.callbacks.onMessage) {
                try {
                    const payload = JSON.parse(message.toString());
                    this.callbacks.onMessage(topic, payload);
                } catch (e) {
                    console.error('Failed to parse MQTT message', e);
                }
            }
        });

        this.client.on('close', () => {
            if (this.callbacks.onDisconnect) this.callbacks.onDisconnect();
        });
    }

    publishJoin(name, color) {
        this.client.publish(`${BASE_TOPIC}/join`, JSON.stringify({
            id: this.playerId,
            name,
            color,
            ts: Date.now()
        }));
    }

    publishState(state) {
        if (!this.client?.connected) return;
        this.client.publish(`${BASE_TOPIC}/state/${this.playerId}`, JSON.stringify({
            ...state,
            id: this.playerId,
            ts: Date.now()
        }));
    }

    publishWin(name, time) {
        if (!this.client?.connected) return;
        this.client.publish(`${BASE_TOPIC}/win`, JSON.stringify({
            id: this.playerId,
            name,
            time,
            ts: Date.now()
        }));
    }

    // MQTT Retain for Leaderboard
    updateHallOfFame(leaderboard) {
        if (!this.client?.connected) return;
        // We store top 5 in separate retained topics
        leaderboard.slice(0, 5).forEach((entry, index) => {
            this.client.publish(`${BASE_TOPIC}/hall-of-fame/${index}`, JSON.stringify(entry), { retain: true });
        });
    }

    on(event, callback) {
        this.callbacks[event] = callback;
    }

    disconnect() {
        if (this.client) {
            this.client.end();
        }
    }
}

export const mqttManager = new MQTTManager();
