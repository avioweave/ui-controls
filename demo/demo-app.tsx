import { useState } from 'react';

import { LabAppShell } from '../src/layout/lab-app-shell.tsx';
import { LabThemeProvider } from '../src/layout/theme.tsx';
import { PageStack } from '../src/layout/page-stack.tsx';
import { PageIntro } from '../src/layout/page-intro.tsx';
import { Section } from '../src/layout/panel.tsx';
import { CardGrid } from '../src/layout/card-grid.tsx';
import { TabBar, type TabBarItem } from '../src/layout/tab-bar.tsx';
import { Accordion, type AccordionItem } from '../src/layout/accordion.tsx';
import { Avatar } from '../src/layout/avatar.tsx';
import { Breadcrumb } from '../src/layout/breadcrumb.tsx';
import { Chip } from '../src/layout/chip.tsx';
import { Tooltip } from '../src/layout/tooltip.tsx';
import { DirectionPad } from '../src/layout/direction-pad.tsx';
import { RadialMenu, type RadialMenuItem } from '../src/layout/radial-menu.tsx';
import { InventoryGrid, type InventorySlot } from '../src/layout/inventory-grid.tsx';
import { ProgressBar } from '../src/layout/progress-bar.tsx';
import { HealthBar } from '../src/layout/health-bar.tsx';
import { XpBar } from '../src/layout/xp-bar.tsx';
import { CircularProgress } from '../src/layout/circular-progress.tsx';
import { CountdownTimer } from '../src/layout/countdown-timer.tsx';

import { ActionButton } from '../src/actions/action-button.tsx';
import { CooldownButton } from '../src/actions/cooldown-button.tsx';
import { HoldProgress } from '../src/actions/hold-progress.tsx';

import { ToggleSwitch } from '../src/form/toggle-switch.tsx';
import { SliderField } from '../src/form/slider-field.tsx';
import { SelectField } from '../src/form/select-field.tsx';
import { TextField } from '../src/form/text-field.tsx';
import { NumberField } from '../src/form/number-field.tsx';
import { CheckboxField } from '../src/form/checkbox-field.tsx';
import { FieldGrid } from '../src/form/field-grid.tsx';
import { ColorPickerField } from '../src/form/color-picker-field.tsx';

import { Altimeter } from '../src/display/altimeter.tsx';
import { AttitudeIndicator } from '../src/display/attitude-indicator.tsx';
import { AirspeedIndicator } from '../src/display/airspeed-indicator.tsx';
import { HeadingIndicator } from '../src/display/heading-indicator.tsx';
import { TurnCoordinator } from '../src/display/turn-coordinator.tsx';
import { VerticalSpeedIndicator } from '../src/display/vertical-speed-indicator.tsx';

import { ModalDialog } from '../src/dialog/dialog.tsx';
import { Pagination } from '../src/navigation/pagination.tsx';
import { CompassStrip } from '../src/navigation/compass-strip.tsx';
import { TimelineScrubber } from '../src/navigation/timeline-scrubber.tsx';

const SECTIONS: TabBarItem[] = [
  { id: 'flight', label: 'Flight displays' },
  { id: 'actions', label: 'Actions' },
  { id: 'form', label: 'Form fields' },
  { id: 'layout', label: 'Layout & HUD' },
  { id: 'nav', label: 'Navigation & dialog' },
];

function FlightDisplaysDemo() {
  const [throttle, setThrottle] = useState(55);
  const [heading, setHeading] = useState(90);
  const [bank, setBank] = useState(0);

  const speedKnots = 40 + throttle * 1.6;
  const altitudeFt = 2500 + throttle * 60;
  const vsFpm = (throttle - 55) * 24;
  const turnRate = bank / 8;

  return (
    <PageStack>
      <PageIntro
        title="Flight instrument displays"
        summary="Six gauges from ui-controls/display, all driven live by the two sliders below."
        utility="These are real SVG instruments (altimeter, attitude, airspeed, heading, turn coordinator, VSI) meant for cockpit/sim dashboards across AvioWeave."
        functions={[
          'AltimeterIndicator',
          'AttitudeIndicator',
          'AirspeedIndicator',
          'HeadingIndicator',
          'TurnCoordinator',
          'VerticalSpeedIndicator',
        ]}
      />
      <Section title="Controls">
        <FieldGrid>
          <SliderField label="Throttle" value={throttle} setValue={setThrottle} min={0} max={100} />
          <SliderField label="Heading (deg)" value={heading} setValue={setHeading} min={0} max={360} />
          <SliderField label="Bank (deg)" value={bank} setValue={setBank} min={-30} max={30} />
        </FieldGrid>
      </Section>
      <Section title="Panel">
        <div className="demo-gauge-row">
          <Altimeter altitudeFt={altitudeFt} />
          <AttitudeIndicator pitchDeg={(throttle - 55) / 6} rollDeg={bank} />
          <AirspeedIndicator speedKnots={speedKnots} />
          <HeadingIndicator headingDeg={heading} bugDeg={(heading + 45) % 360} />
          <TurnCoordinator turnRateDegPerSec={turnRate} slipSkid={bank / 30} />
          <VerticalSpeedIndicator fpm={vsFpm} />
        </div>
      </Section>
    </PageStack>
  );
}

function ActionsDemo() {
  const [cooldown, setCooldown] = useState(0);
  const [holdCount, setHoldCount] = useState(0);

  return (
    <PageStack>
      <PageIntro
        title="Action controls"
        summary="Buttons built for game/HUD interactions: variants, a cooldown sweep and a hold-to-confirm control."
        utility="These back ability bars and destructive confirmations across Kognabo-derived UIs."
        functions={['ActionButton', 'CooldownButton', 'HoldProgress']}
      />
      <Section title="Action buttons">
        <div className="demo-row">
          <ActionButton variant="primary" onClick={() => setHoldCount((n) => n + 1)}>
            Primary
          </ActionButton>
          <ActionButton variant="success">Success</ActionButton>
          <ActionButton variant="warning">Warning</ActionButton>
          <ActionButton variant="danger">Danger</ActionButton>
        </div>
      </Section>
      <Section title="Cooldown button">
        <div className="demo-row">
          <CooldownButton
            cooldownPercent={cooldown}
            onClick={() => setCooldown(100)}
            variant="primary"
          >
            Cast fireball
          </CooldownButton>
          <ActionButton
            variant="neutral"
            onClick={() =>
              setCooldown((c) => (c > 0 ? Math.max(0, c - 20) : 0))
            }
          >
            Tick cooldown down (-20%)
          </ActionButton>
          <span className="demo-hint">cooldown: {cooldown}%</span>
        </div>
      </Section>
      <Section title="Hold to confirm">
        <div className="demo-row">
          <HoldProgress
            onComplete={() => setHoldCount((n) => n + 1)}
          >
            Hold to eject
          </HoldProgress>
          <span className="demo-hint">completions: {holdCount}</span>
        </div>
      </Section>
    </PageStack>
  );
}

function FormFieldsDemo() {
  const [text, setText] = useState('N172AV');
  const [enabled, setEnabled] = useState(true);
  const [volume, setVolume] = useState(70);
  const [unit, setUnit] = useState<'ft' | 'm'>('ft');
  const [altitude, setAltitude] = useState(8500);
  const [transponder, setTransponder] = useState(false);
  const [color, setColor] = useState('#f7c66a');

  return (
    <PageStack>
      <PageIntro
        title="Form fields"
        summary="Labelled inputs with consistent hints, errors and audio cues."
        utility="Every settings/setup screen in a Kognabo-style app is built from this set rather than raw inputs."
        functions={[
          'TextField',
          'NumberField',
          'ToggleSwitch',
          'CheckboxField',
          'SelectField',
          'SliderField',
          'ColorPickerField',
        ]}
      />
      <Section title="Aircraft setup">
        <FieldGrid>
          <TextField label="Tail number" value={text} setValue={setText} />
          <NumberField
            label="Cruise altitude"
            value={altitude}
            setValue={setAltitude}
            min={0}
            max={45000}
            step={100}
          />
          <SelectField
            label="Altitude unit"
            value={unit}
            setValue={setUnit}
            options={[
              { value: 'ft', label: 'Feet' },
              { value: 'm', label: 'Meters' },
            ]}
          />
          <SliderField label="Com volume" value={volume} setValue={setVolume} min={0} max={100} />
          <ToggleSwitch label="Avionics power" checked={enabled} setChecked={setEnabled} />
          <CheckboxField
            label="Squawk transponder"
            checked={transponder}
            setChecked={setTransponder}
          />
          <ColorPickerField label="Panel accent" value={color} setValue={setColor} />
        </FieldGrid>
      </Section>
    </PageStack>
  );
}

function LayoutHudDemo() {
  const [tab, setTab] = useState('gauges');
  const [health, setHealth] = useState(72);
  const [xp, setXp] = useState(340);
  const [slots] = useState<InventorySlot[]>([
    { id: 'fuel', icon: '⛽', label: 'Fuel can', count: 3 },
    { id: 'map', icon: '🗺️', label: 'Chart', selected: true },
    { id: 'radio', icon: '📻', label: 'Spare radio' },
    { id: 'first-aid', icon: '🩹', label: 'First aid kit', count: 1 },
  ]);
  const radialItems: RadialMenuItem[] = [
    { id: 'gear', label: 'Gear' },
    { id: 'flaps', label: 'Flaps' },
    { id: 'lights', label: 'Lights' },
    { id: 'autopilot', label: 'Autopilot' },
  ];
  const accordionItems: AccordionItem[] = [
    { id: 'preflight', title: 'Pre-flight checklist', content: 'Fuel, oil, controls free and correct.' },
    { id: 'taxi', title: 'Taxi checklist', content: 'Brakes checked, flight instruments set.' },
    { id: 'cruise', title: 'Cruise checklist', content: 'Power set, mixture leaned, fuel monitored.' },
  ];

  return (
    <PageStack>
      <PageIntro
        title="Layout & HUD widgets"
        summary="General layout scaffolding plus game-HUD primitives: bars, badges, menus and grids."
        utility="These compose the chrome around the instruments: status readouts, inventory, context menus."
        functions={[
          'TabBar',
          'Accordion',
          'Avatar',
          'Breadcrumb',
          'Chip',
          'Tooltip',
          'DirectionPad',
          'RadialMenu',
          'InventoryGrid',
          'ProgressBar',
          'HealthBar',
          'XpBar',
          'CircularProgress',
          'CountdownTimer',
        ]}
      />
      <Section title="Identity & navigation">
        <div className="demo-row">
          <Avatar fallback="AV" status="online" />
          <Breadcrumb
            items={[
              { label: 'AvioWeave', href: '#' },
              { label: 'ui-controls', href: '#' },
              { label: 'Demo' },
            ]}
          />
          <Chip variant="primary">react-19</Chip>
          <Chip variant="success">241 src files</Chip>
          <Tooltip content="Rendered by the library's own Tooltip">
            <Chip variant="info">hover me</Chip>
          </Tooltip>
        </div>
      </Section>
      <Section title="Tabs">
        <TabBar items={SECTIONS.map((s) => ({ id: s.id, label: s.label }))} activeId={tab === 'gauges' ? 'flight' : tab} onSelect={setTab} />
        <TabBar
          items={[
            { id: 'gauges', label: 'Gauges' },
            { id: 'inventory', label: 'Inventory' },
            { id: 'controls', label: 'Controls' },
          ]}
          activeId={tab}
          onSelect={setTab}
        />
      </Section>
      <Section title="Status bars & badges">
        <CardGrid>
          <HealthBar current={health} max={100} label="Hull" showValue />
          <XpBar current={xp} max={500} level={3} label="Pilot" />
          <ProgressBar value={health} label="Fuel" variant="warning" />
          <div className="demo-row">
            <CircularProgress value={health} max={100} label="Health" variant="danger" center={`${health}%`} />
            <CountdownTimer seconds={60} running />
          </div>
          <div className="demo-row">
            <ActionButtonLike onClick={() => setHealth((h) => Math.max(0, h - 10))} label="Take damage (-10)" />
            <ActionButtonLike onClick={() => setXp((x) => x + 40)} label="Gain XP (+40)" />
          </div>
        </CardGrid>
      </Section>
      <Section title="Direction pad & radial menu">
        <div className="demo-row">
          <DirectionPad label="Trim" />
          <RadialMenu items={radialItems} onSelect={() => {}} />
        </div>
      </Section>
      <Section title="Inventory grid">
        <InventoryGrid slots={slots} columns={4} />
      </Section>
      <Section title="Accordion">
        <Accordion items={accordionItems} defaultOpen={['preflight']} />
      </Section>
    </PageStack>
  );
}

function ActionButtonLike(props: { onClick: () => void; label: string }) {
  return (
    <ActionButton variant="secondary" onClick={props.onClick}>
      {props.label}
    </ActionButton>
  );
}

function NavDialogDemo() {
  const [page, setPage] = useState(1);
  const [positionMs, setPositionMs] = useState(15000);
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <PageStack>
      <PageIntro
        title="Navigation & dialog"
        summary="Pagination, a compass strip, a timeline scrubber, and a focus-trapping modal dialog."
        utility="These are the controls used to move through records, maps and recorded flights, plus the one modal primitive everything else builds on."
        functions={['Pagination', 'CompassStrip', 'TimelineScrubber', 'ModalDialog']}
      />
      <Section title="Pagination">
        <Pagination page={page} setPage={setPage} totalPages={12} showFirstLast />
      </Section>
      <Section title="Compass strip">
        <CompassStrip
          headingDeg={page * 30}
          markers={[
            { bearingDeg: 45, label: 'KJFK' },
            { bearingDeg: 200, label: 'KBOS' },
          ]}
        />
      </Section>
      <Section title="Timeline scrubber">
        <TimelineScrubber
          durationMs={120000}
          positionMs={positionMs}
          onSeek={setPositionMs}
          markers={[{ atMs: 30000, label: 'Takeoff' }, { atMs: 90000, label: 'Landing' }]}
        />
      </Section>
      <Section title="Modal dialog">
        <ActionButton variant="primary" onClick={() => setDialogOpen(true)}>
          Open dialog
        </ActionButton>
        {dialogOpen && (
          <ModalDialog
            onClose={() => setDialogOpen(false)}
            title="Confirm flight plan"
            titleId="demo-dialog-title"
          >
            <p id="demo-dialog-title">
              This is a real <code>ModalDialog</code> — it traps focus and
              restores it to the button on close.
            </p>
            <ActionButton variant="success" onClick={() => setDialogOpen(false)}>
              File flight plan
            </ActionButton>
          </ModalDialog>
        )}
      </Section>
    </PageStack>
  );
}

export function DemoApp() {
  const [section, setSection] = useState('flight');

  return (
    <LabThemeProvider theme="dark">
      <LabAppShell
      sidebar={
        <nav className="demo-sidebar-nav" aria-label="Demo sections">
          <div className="demo-sidebar-title">@avioweave/ui-controls</div>
          <p className="demo-sidebar-sub">Live demo — real public API</p>
          {SECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={
                'demo-sidebar-link' +
                (section === item.id ? ' demo-sidebar-link-active' : '')
              }
              onClick={() => setSection(item.id)}
            >
              {item.label}
            </button>
          ))}
          <a
            className="demo-sidebar-link"
            href="https://github.com/avioweave/ui-controls"
          >
            Source ↗
          </a>
        </nav>
      }
    >
      {section === 'flight' && <FlightDisplaysDemo />}
      {section === 'actions' && <ActionsDemo />}
      {section === 'form' && <FormFieldsDemo />}
      {section === 'layout' && <LayoutHudDemo />}
      {section === 'nav' && <NavDialogDemo />}
      </LabAppShell>
    </LabThemeProvider>
  );
}
