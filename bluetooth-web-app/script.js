// Bluetooth Web App - Main JavaScript File
class BluetoothDeviceManager {
    constructor() {
        this.device = null;
        this.server = null;
        this.isConnected = false;
        this.services = new Map();
        
        // DOM Elements
        this.connectBtn = document.getElementById('connectBtn');
        this.disconnectBtn = document.getElementById('disconnectBtn');
        this.statusDot = document.querySelector('.status-dot');
        this.statusText = document.querySelector('.status-text');
        this.deviceName = document.getElementById('deviceName');
        this.deviceId = document.getElementById('deviceId');
        this.connectionStatus = document.getElementById('connectionStatus');
        this.gattStatus = document.getElementById('gattStatus');
        this.hfpIndicator = document.getElementById('hfpIndicator');
        this.hfpStatus = document.getElementById('hfpStatus');
        this.hfpDetails = document.getElementById('hfpDetails');
        this.audioGateway = document.getElementById('audioGateway');
        this.handsFreeUnit = document.getElementById('handsFreeUnit');
        this.servicesList = document.getElementById('servicesList');
        this.logs = document.getElementById('logs');
        this.clearLogsBtn = document.getElementById('clearLogsBtn');
        
        // Known HFP UUIDs
        this.HFP_UUIDS = {
            HANDS_FREE: '0000111e-0000-1000-8000-00805f9b34fb',
            AUDIO_GATEWAY: '0000111f-0000-1000-8000-00805f9b34fb',
            HEADSET: '00001108-0000-1000-8000-00805f9b34fb',
            HEADSET_AUDIO_GATEWAY: '00001112-0000-1000-8000-00805f9b34fb'
        };
        
        // Known Audio Service UUIDs
        this.AUDIO_UUIDS = [
            '0000110a-0000-1000-8000-00805f9b34fb', // A2DP Source
            '0000110b-0000-1000-8000-00805f9b34fb', // A2DP Sink
            '0000110c-0000-1000-8000-00805f9b34fb', // AVRCP Target
            '0000110e-0000-1000-8000-00805f9b34fb', // AVRCP Controller
            this.HFP_UUIDS.HANDS_FREE,
            this.HFP_UUIDS.AUDIO_GATEWAY,
            this.HFP_UUIDS.HEADSET,
            this.HFP_UUIDS.HEADSET_AUDIO_GATEWAY
        ];
        
        this.initializeEventListeners();
        this.checkBluetoothSupport();
    }
    
    initializeEventListeners() {
        this.connectBtn.addEventListener('click', () => this.connectToDevice());
        this.disconnectBtn.addEventListener('click', () => this.disconnectFromDevice());
        this.clearLogsBtn.addEventListener('click', () => this.clearLogs());
    }
    
    checkBluetoothSupport() {
        if (!navigator.bluetooth) {
            this.addLog('❌ Trình duyệt không hỗ trợ Web Bluetooth API', 'error');
            this.connectBtn.disabled = true;
            this.updateStatus('error', 'Không hỗ trợ Bluetooth');
            return false;
        }
        
        this.addLog('✅ Web Bluetooth API được hỗ trợ', 'success');
        return true;
    }
    
    async connectToDevice() {
        try {
            this.addLog('🔍 Bắt đầu tìm kiếm thiết bị Bluetooth...', 'info');
            this.updateStatus('connecting', 'Đang tìm kiếm...');
            this.connectBtn.disabled = true;
            
            // Request device with audio services
            const options = {
                filters: [
                    { services: ['battery_service'] },
                    { services: ['device_information'] },
                    { namePrefix: 'AirPods' },
                    { namePrefix: 'WH-' },
                    { namePrefix: 'WF-' },
                    { namePrefix: 'Beats' },
                    { namePrefix: 'Bose' },
                    { namePrefix: 'Sony' },
                    { namePrefix: 'JBL' },
                    { namePrefix: 'Sennheiser' }
                ],
                acceptAllDevices: false,
                optionalServices: [
                    'battery_service',
                    'device_information',
                    'generic_access',
                    'generic_attribute',
                    ...this.AUDIO_UUIDS
                ]
            };
            
            // Fallback to accept all devices if no audio devices found
            try {
                this.device = await navigator.bluetooth.requestDevice(options);
            } catch (error) {
                if (error.name === 'NotFoundError') {
                    this.addLog('⚠️ Không tìm thấy tai nghe. Thử tìm tất cả thiết bị...', 'warning');
                    this.device = await navigator.bluetooth.requestDevice({
                        acceptAllDevices: true,
                        optionalServices: [
                            'battery_service',
                            'device_information',
                            'generic_access',
                            'generic_attribute',
                            ...this.AUDIO_UUIDS
                        ]
                    });
                } else {
                    throw error;
                }
            }
            
            this.addLog(`🎧 Đã chọn thiết bị: ${this.device.name || 'Thiết bị không tên'}`, 'success');
            
            // Set up disconnect listener
            this.device.addEventListener('gattserverdisconnected', () => {
                this.handleDisconnection();
            });
            
            // Connect to GATT server
            this.addLog('🔗 Đang kết nối tới GATT server...', 'info');
            this.server = await this.device.gatt.connect();
            
            this.isConnected = true;
            this.updateDeviceInfo();
            this.updateStatus('connected', 'Đã kết nối');
            this.connectBtn.disabled = false;
            this.disconnectBtn.disabled = false;
            
            this.addLog('✅ Kết nối thành công!', 'success');
            
            // Discover services
            await this.discoverServices();
            
        } catch (error) {
            this.addLog(`❌ Lỗi kết nối: ${error.message}`, 'error');
            this.updateStatus('disconnected', 'Lỗi kết nối');
            this.connectBtn.disabled = false;
            console.error('Connection error:', error);
        }
    }
    
    async disconnectFromDevice() {
        try {
            if (this.device && this.device.gatt.connected) {
                this.addLog('🔌 Đang ngắt kết nối...', 'info');
                await this.device.gatt.disconnect();
            }
            this.handleDisconnection();
            this.addLog('✅ Đã ngắt kết nối thành công', 'success');
        } catch (error) {
            this.addLog(`❌ Lỗi khi ngắt kết nối: ${error.message}`, 'error');
            console.error('Disconnection error:', error);
        }
    }
    
    handleDisconnection() {
        this.isConnected = false;
        this.server = null;
        this.services.clear();
        
        this.updateStatus('disconnected', 'Chưa kết nối');
        this.resetDeviceInfo();
        this.connectBtn.disabled = false;
        this.disconnectBtn.disabled = true;
        
        this.addLog('📱 Thiết bị đã ngắt kết nối', 'warning');
    }
    
    updateDeviceInfo() {
        if (this.device) {
            this.deviceName.textContent = this.device.name || 'Thiết bị không tên';
            this.deviceId.textContent = this.device.id || 'Không có ID';
            this.connectionStatus.textContent = this.isConnected ? 'Đã kết nối' : 'Chưa kết nối';
            this.gattStatus.textContent = this.server && this.server.connected ? 'Đã kết nối' : 'Chưa kết nối';
        }
    }
    
    resetDeviceInfo() {
        this.deviceName.textContent = '---';
        this.deviceId.textContent = '---';
        this.connectionStatus.textContent = 'Chưa kết nối';
        this.gattStatus.textContent = '---';
        this.hfpIndicator.textContent = '❓';
        this.hfpStatus.textContent = 'Chưa kiểm tra';
        this.hfpDetails.style.display = 'none';
        this.audioGateway.textContent = '---';
        this.handsFreeUnit.textContent = '---';
        this.servicesList.innerHTML = '<p class="no-data">Chưa có dữ liệu dịch vụ</p>';
    }
    
    async discoverServices() {
        try {
            this.addLog('🔍 Đang khám phá các dịch vụ...', 'info');
            
            const services = await this.server.getPrimaryServices();
            this.services.clear();
            
            let servicesHTML = '';
            let hfpSupported = false;
            let audioGatewayFound = false;
            let handsFreeFound = false;
            
            for (const service of services) {
                const serviceInfo = await this.getServiceInfo(service);
                this.services.set(service.uuid, serviceInfo);
                
                // Check for HFP support
                if (this.isHFPRelatedService(service.uuid)) {
                    hfpSupported = true;
                    if (service.uuid === this.HFP_UUIDS.AUDIO_GATEWAY || 
                        service.uuid === this.HFP_UUIDS.HEADSET_AUDIO_GATEWAY) {
                        audioGatewayFound = true;
                    }
                    if (service.uuid === this.HFP_UUIDS.HANDS_FREE || 
                        service.uuid === this.HFP_UUIDS.HEADSET) {
                        handsFreeFound = true;
                    }
                }
                
                servicesHTML += this.createServiceHTML(serviceInfo);
                this.addLog(`📋 Tìm thấy dịch vụ: ${serviceInfo.name}`, 'info');
            }
            
            // Update HFP status
            this.updateHFPStatus(hfpSupported, audioGatewayFound, handsFreeFound);
            
            // Update services list
            if (servicesHTML) {
                this.servicesList.innerHTML = servicesHTML;
            } else {
                this.servicesList.innerHTML = '<p class="no-data">Không tìm thấy dịch vụ nào</p>';
            }
            
            this.addLog(`✅ Khám phá hoàn tất. Tìm thấy ${services.length} dịch vụ`, 'success');
            
        } catch (error) {
            this.addLog(`❌ Lỗi khám phá dịch vụ: ${error.message}`, 'error');
            console.error('Service discovery error:', error);
        }
    }
    
    async getServiceInfo(service) {
        const serviceInfo = {
            uuid: service.uuid,
            name: this.getServiceName(service.uuid),
            characteristics: []
        };
        
        try {
            const characteristics = await service.getCharacteristics();
            for (const characteristic of characteristics) {
                serviceInfo.characteristics.push({
                    uuid: characteristic.uuid,
                    name: this.getCharacteristicName(characteristic.uuid),
                    properties: Object.keys(characteristic.properties).filter(
                        prop => characteristic.properties[prop]
                    )
                });
            }
        } catch (error) {
            console.warn(`Could not get characteristics for service ${service.uuid}:`, error);
        }
        
        return serviceInfo;
    }
    
    isHFPRelatedService(uuid) {
        return Object.values(this.HFP_UUIDS).includes(uuid.toLowerCase()) ||
               this.AUDIO_UUIDS.includes(uuid.toLowerCase());
    }
    
    updateHFPStatus(supported, audioGateway, handsFree) {
        if (supported) {
            this.hfpIndicator.textContent = '✅';
            this.hfpStatus.textContent = 'Được hỗ trợ';
            this.hfpDetails.style.display = 'block';
            this.audioGateway.textContent = audioGateway ? 'Có' : 'Không';
            this.handsFreeUnit.textContent = handsFree ? 'Có' : 'Không';
            this.addLog('🎵 Thiết bị hỗ trợ HFP (Hands-Free Profile)', 'success');
        } else {
            this.hfpIndicator.textContent = '❌';
            this.hfpStatus.textContent = 'Không được hỗ trợ';
            this.hfpDetails.style.display = 'none';
            this.addLog('⚠️ Thiết bị không hỗ trợ HFP hoặc không thể xác định', 'warning');
        }
    }
    
    createServiceHTML(serviceInfo) {
        let html = `
            <div class="service-item">
                <div class="service-name">${serviceInfo.name}</div>
                <div class="service-uuid">${serviceInfo.uuid}</div>
        `;
        
        if (serviceInfo.characteristics.length > 0) {
            html += `<div class="characteristics-list">`;
            for (const char of serviceInfo.characteristics) {
                html += `
                    <div class="characteristic-item">
                        📝 ${char.name} - ${char.properties.join(', ')}
                    </div>
                `;
            }
            html += `</div>`;
        }
        
        html += `</div>`;
        return html;
    }
    
    getServiceName(uuid) {
        const serviceNames = {
            '00001800-0000-1000-8000-00805f9b34fb': 'Generic Access',
            '00001801-0000-1000-8000-00805f9b34fb': 'Generic Attribute',
            '0000180f-0000-1000-8000-00805f9b34fb': 'Battery Service',
            '0000180a-0000-1000-8000-00805f9b34fb': 'Device Information',
            '0000110a-0000-1000-8000-00805f9b34fb': 'A2DP Source',
            '0000110b-0000-1000-8000-00805f9b34fb': 'A2DP Sink',
            '0000110c-0000-1000-8000-00805f9b34fb': 'AVRCP Target',
            '0000110e-0000-1000-8000-00805f9b34fb': 'AVRCP Controller',
            [this.HFP_UUIDS.HANDS_FREE]: 'Hands-Free Profile',
            [this.HFP_UUIDS.AUDIO_GATEWAY]: 'Audio Gateway',
            [this.HFP_UUIDS.HEADSET]: 'Headset Profile',
            [this.HFP_UUIDS.HEADSET_AUDIO_GATEWAY]: 'Headset Audio Gateway'
        };
        
        return serviceNames[uuid.toLowerCase()] || `Unknown Service (${uuid})`;
    }
    
    getCharacteristicName(uuid) {
        const charNames = {
            '00002a00-0000-1000-8000-00805f9b34fb': 'Device Name',
            '00002a01-0000-1000-8000-00805f9b34fb': 'Appearance',
            '00002a19-0000-1000-8000-00805f9b34fb': 'Battery Level',
            '00002a29-0000-1000-8000-00805f9b34fb': 'Manufacturer Name',
            '00002a24-0000-1000-8000-00805f9b34fb': 'Model Number',
            '00002a25-0000-1000-8000-00805f9b34fb': 'Serial Number',
            '00002a27-0000-1000-8000-00805f9b34fb': 'Hardware Revision',
            '00002a26-0000-1000-8000-00805f9b34fb': 'Firmware Revision',
            '00002a28-0000-1000-8000-00805f9b34fb': 'Software Revision'
        };
        
        return charNames[uuid.toLowerCase()] || `Unknown Characteristic (${uuid})`;
    }
    
    updateStatus(status, text) {
        this.statusDot.className = `status-dot ${status}`;
        this.statusText.textContent = text;
    }
    
    addLog(message, type = 'info') {
        const timestamp = new Date().toLocaleTimeString('vi-VN');
        const logEntry = document.createElement('p');
        logEntry.className = `log-entry ${type}`;
        logEntry.textContent = `${timestamp} - ${message}`;
        
        this.logs.appendChild(logEntry);
        this.logs.scrollTop = this.logs.scrollHeight;
        
        // Limit log entries to prevent memory issues
        const logEntries = this.logs.querySelectorAll('.log-entry');
        if (logEntries.length > 100) {
            logEntries[0].remove();
        }
    }
    
    clearLogs() {
        this.logs.innerHTML = '<p class="log-entry">📋 Nhật ký đã được xóa...</p>';
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new BluetoothDeviceManager();
});

// Add service worker registration for PWA capabilities (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('Service Worker registered successfully:', registration.scope);
            })
            .catch(error => {
                console.log('Service Worker registration failed:', error);
            });
    });
}