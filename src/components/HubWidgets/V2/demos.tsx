// Stateful comparisons used by the V2 component stories.
import { useState } from 'react'
import { HubLanguageSwitcher as HubLanguageSwitcherV1, HubSidebarUser } from '../navigation'
import { V2Compare } from './docs'
import { HubLanguageSwitcher, HubWorkspaceSwitcher } from './widgets'

export function V2SwitcherCompare() {
  const [v1, setV1] = useState('en')
  const [v2, setV2] = useState('en')
  return <V2Compare
    v1={<div className="v2-stack"><HubSidebarUser name="Sam Janssens" roles={['Owner']} /><HubLanguageSwitcherV1 value={v1} onChange={setV1} /></div>}
    v2={<div className="v2-stack" style={{ maxWidth: 280 }}><HubWorkspaceSwitcher organisation="Northgate" project="Default project" organisations={['Northgate', 'Waterfront Logistics']} projects={['Default project', 'Depot']} /><HubLanguageSwitcher value={v2} onChange={setV2} /></div>}
    changes={['Every V2 control sets font: inherit, so no switcher falls back to Arial.', 'The switcher button says what it does: "Workspace: Northgate, Default project. Switch workspace".']} />
}

