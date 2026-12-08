export class TrackingError extends Error {
    code;
    constructor(code, message) {
        super(message);
        this.code = code;
        this.name = 'TrackingError';
    }
}
/** The default until the internal system URL, auth, and response shape exist. */
export class UnconfiguredTrackingProvider {
    id = 'unconfigured';
    configured = false;
    async query() {
        throw new TrackingError('not-configured', '内部物流系统尚未接入；未配置前不会显示或推测船位、轨迹和状态。');
    }
}
export class TrackingService {
    provider;
    constructor(provider) {
        this.provider = provider;
    }
    get providerId() {
        return this.provider.id;
    }
    get configured() {
        return this.provider.configured;
    }
    async query(query, signal) {
        return await this.provider.query(query, signal);
    }
}
