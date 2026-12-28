import { HubLogs } from '../logs'
import type { HubLogLevel, HubLogLine } from '../logs'
import { HubModal } from '../surfaces'
import { HubButton } from '../controls'

const at = (second: number) => new Date(2026, 11, 28, 8, 38, second, 120)

const written: Omit<HubLogLine, 'id'>[] = [
  { time: at(2), level: 'info', source: 'main', message: 'Starting the Agent', details: [{ name: 'version', value: 'v3.17.0' }] },
  { time: at(4), level: 'info', source: 'capture', message: 'Opened main RTSP stream' },
  { time: at(9), level: 'debug', source: 'capture', message: 'Received packet group', details: [{ name: 'packets', value: '48' }] },
  { time: at(14), level: 'info', source: 'cloud', message: 'Heartbeat received by Hub' },
  { time: at(21), level: 'warn', source: 'video/mp4', message: 'Keyframe interval is longer than the recording buffer', details: [{ name: 'interval', value: '4.2s' }] },
  { time: at(26), level: 'info', source: 'cloud', message: 'Uploading recording to Hub', details: [{ name: 'file', value: '1798443506_6-967003_entrance_200-200-400-400_24_769.mp4' }] },
  { time: at(33), level: 'info', source: 'cloud', message: 'Upload completed' },
  { time: at(41), level: 'error', source: 'onvif', message: 'Could not read the relay outputs', error: 'EOF' },
  { time: at(43), level: 'error', source: 'capture', message: 'Could not connect to the RTSP stream',
    error: 'dial tcp 192.0.2.41:554: connect: connection refused', details: [{ name: 'attempt', value: '3' }] },
  { level: 'other', message: 'goroutine 1 [running]:\nmain.main()\n\t/agent/main.go:42 +0x1d' },
  { time: at(48), level: 'info', source: 'capture', message: 'Opened main RTSP stream' },
  { time: at(50), level: 'info', source: 'cloud', message: 'Heartbeat received by Hub' },
]

const surface = { padding: 24, borderRadius: 'var(--radius)', background: 'var(--card)' }

export function LogsExample({ content = 'agent', framed = true }: { content?: 'agent' | 'errors' | 'empty'; framed?: boolean }) {
  const lines = written
    .filter(line => content === 'agent' || (content === 'errors' && (['error', 'other'] as HubLogLevel[]).includes(line.level)))
    .map((line, index) => ({ ...line, id: String(index) }))
  return <div style={framed ? surface : undefined}><HubLogs label="Logs of agent-entrance" lines={lines} /></div>
}

// Where Hub shows it: in a dialog on the Factory page and on the device page.
export function LogsInDialog() {
  return <HubModal open inline title="Agent agent-entrance" onClose={() => {}} actions={<HubButton variant="outlined">Close</HubButton>}>
    <LogsExample framed={false} />
  </HubModal>
}
