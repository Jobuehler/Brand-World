import { useEffect } from 'react'
import { BRAND } from '../brand.config'
import { resumeAudio } from '../core/audio'
import { triggerActive } from '../core/interact'
import { allCollected, collectedCount, STATION_IDS, useWorld, type StationId } from '../core/store'

const STATION_META: Record<StationId, { label: string; place: string }> = {
  positioning: { label: 'Positioning', place: 'The Reading Terrace' },
  colour: { label: 'Colour & Material', place: 'The Ink Cabinet' },
  voice: { label: 'Voice', place: 'The Proof Room' },
  services: { label: 'Services', place: 'The Atelier Row' },
}

function SwatchRow({ hex, name }: { hex: string; name: string }) {
  return (
    <div className="swatch-row">
      <span className="swatch" style={{ background: hex }} />
      <span className="swatch-name">{name}</span>
      <span className="swatch-hex">{hex.toUpperCase()}</span>
    </div>
  )
}

function ColourContent() {
  return (
    <div>
      <SwatchRow hex={BRAND.colors.accents[0]} name="Oxblood, the one accent" />
      {BRAND.colors.neutrals.map((hex, i) => (
        <SwatchRow key={hex} hex={hex} name={['Paper', 'Parchment', 'Ink', 'Slate', 'Umber'][i] ?? 'Neutral'} />
      ))}
      <SwatchRow hex={BRAND.colors.metal} name="Brass, the signature metal" />
      <p className="panel-note">
        Set in {BRAND.fonts.display} for display and {BRAND.fonts.body} for body. Ink, paper, dust. Nothing decorative
        touches the accent.
      </p>
    </div>
  )
}

function PositioningContent() {
  return (
    <ol className="statement-list">
      {BRAND.positioning.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ol>
  )
}

function VoiceContent() {
  return (
    <ul className="voice-list">
      {BRAND.voice.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  )
}

function ServicesContent() {
  return (
    <div className="services-list">
      {BRAND.services.map((service) => (
        <div key={service.title} className="service">
          <h4>{service.title}</h4>
          <p>{service.blurb}</p>
        </div>
      ))}
    </div>
  )
}

function StationPanel() {
  const panel = useWorld((s) => s.panel)
  const setPanel = useWorld((s) => s.setPanel)
  const tokens = useWorld((s) => s.tokens)

  if (!panel) return null

  const close = () => setPanel(null)
  const remaining = 4 - collectedCount(tokens)

  let title = ''
  let place = ''
  let body: React.ReactNode = null
  let collectedStamp = false

  if (panel === 'charm') {
    title = 'Made slowly.'
    place = 'A brass composing stick, one set line of type'
    body = (
      <p className="panel-note">
        The line reads itself the moment the stick is lifted. Set it down anywhere. It stays where it is placed.
      </p>
    )
  } else if (panel === 'bindery') {
    title = 'The doors are chained'
    place = 'The Bindery'
    body = (
      <p className="panel-note">
        A bindery gathers the folded sections and makes them one book.{' '}
        {remaining === 1
          ? `One ${BRAND.tokenSingular} remains.`
          : `${remaining} ${BRAND.tokenName} remain.`}{' '}
        The oxblood light above the door stays lit until then.
      </p>
    )
  } else {
    const meta = STATION_META[panel]
    title = meta.label
    place = meta.place
    collectedStamp = true
    body =
      panel === 'positioning' ? (
        <PositioningContent />
      ) : panel === 'colour' ? (
        <ColourContent />
      ) : panel === 'voice' ? (
        <VoiceContent />
      ) : (
        <ServicesContent />
      )
  }

  return (
    <div className="overlay panel-overlay" role="dialog" aria-modal="true" aria-label={title}>
      <div className="panel">
        <div className="panel-head">
          <div>
            <p className="eyebrow">{place}</p>
            <h3>{title}</h3>
          </div>
          {collectedStamp && <span className="seal">{BRAND.tokenSingular} collected</span>}
        </div>
        <div className="panel-body">{body}</div>
        <button className="btn" onClick={close} autoFocus>
          Back to the quarter
        </button>
      </div>
    </div>
  )
}

function BrandBook() {
  const bookOpen = useWorld((s) => s.bookOpen)
  const setBookOpen = useWorld((s) => s.setBookOpen)
  const tokens = useWorld((s) => s.tokens)
  const opened = useWorld((s) => s.binderyOpened)

  if (!bookOpen) return null

  return (
    <div className="overlay book-overlay" role="dialog" aria-modal="true" aria-label="The Brand Book">
      <div className="book">
        <header className="book-cover">
          <p className="eyebrow">{BRAND.worldName} · The Brand Book</p>
          <h1>{BRAND.wordmark}</h1>
          <p className="tagline">{BRAND.tagline}</p>
          {opened && <p className="book-unlocked">Bound at the Bindery. Every {BRAND.tokenSingular} gathered.</p>}
        </header>

        <section>
          <h2>Positioning</h2>
          <PositioningContent />
        </section>

        <section>
          <h2>Colour &amp; Material</h2>
          <ColourContent />
        </section>

        <section>
          <h2>Voice</h2>
          <VoiceContent />
        </section>

        <section>
          <h2>Services</h2>
          <ServicesContent />
        </section>

        <section>
          <h2>{BRAND.tokenName}</h2>
          <p className="panel-note">
            Each station in the quarter gives one {BRAND.tokenSingular}. The Bindery opens when all four are gathered.
          </p>
          <div className="book-tokens">
            {STATION_IDS.map((id) => (
              <span key={id} className={tokens[id] ? 'token-chip is-collected' : 'token-chip'}>
                {STATION_META[id].label}
              </span>
            ))}
          </div>
        </section>

        <footer className="book-foot">
          <p>{BRAND.secondaryLine}</p>
        </footer>

        <button className="btn" onClick={() => setBookOpen(false)} autoFocus>
          Close the book
        </button>
      </div>
    </div>
  )
}

function Hint() {
  const hintDismissed = useWorld((s) => s.hintDismissed)
  const dismissHint = useWorld((s) => s.dismissHint)
  if (hintDismissed) return null
  return (
    <div className="overlay hint-overlay" role="dialog" aria-modal="true" aria-label="Welcome">
      <div className="panel hint">
        <p className="eyebrow">{BRAND.name} presents</p>
        <h1>{BRAND.worldName}</h1>
        <p className="hint-premise">
          A terraced quarter on a lakeside hillside, built around a press. The Friday run still crosses the sky every
          week. Four stations hold the brand. Gather their {BRAND.tokenName} and the Bindery opens.
        </p>
        <div className="hint-controls">
          <span><kbd>W A S D</kbd> or arrows to walk</span>
          <span><kbd>Shift</kbd> to run</span>
          <span><kbd>Space</kbd> to jump</span>
          <span><kbd>E</kbd> or <kbd>Enter</kbd> to interact</span>
          <span><kbd>Esc</kbd> for the Brand Book</span>
        </div>
        <button
          className="btn btn-accent"
          autoFocus
          onClick={() => {
            resumeAudio()
            dismissHint()
          }}
        >
          Enter the quarter
        </button>
        <p className="hint-flat">No walking required: the full Brand Book is one keypress away, from the first frame.</p>
      </div>
    </div>
  )
}

export function Hud() {
  const prompt = useWorld((s) => s.prompt)
  const tokens = useWorld((s) => s.tokens)
  const bookOpen = useWorld((s) => s.bookOpen)
  const panel = useWorld((s) => s.panel)
  const hintDismissed = useWorld((s) => s.hintDismissed)
  const soundOn = useWorld((s) => s.soundOn)
  const setSoundOn = useWorld((s) => s.setSoundOn)
  const setBookOpen = useWorld((s) => s.setBookOpen)
  const unlocked = allCollected(tokens)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Audio may only ever start inside a user gesture handler.
      resumeAudio()
      const state = useWorld.getState()
      if (!state.hintDismissed) {
        if (e.key === 'Enter' || e.key === 'Escape' || e.key.toLowerCase() === 'e') {
          state.dismissHint()
        }
        return
      }
      switch (e.key) {
        case 'Escape':
          if (state.panel) state.setPanel(null)
          else state.setBookOpen(!state.bookOpen)
          break
        case 'o':
        case 'O':
          state.toggleInk()
          break
        case 'g':
        case 'G':
          state.toggleGrade()
          break
        case 'e':
        case 'E':
        case 'Enter':
          if (state.panel) state.setPanel(null)
          else if (state.bookOpen) state.setBookOpen(false)
          else triggerActive()
          break
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="hud">
      <header className="hud-top">
        <div className="hud-brand">
          <span className="hud-wordmark">{BRAND.wordmark}</span>
          <span className="hud-world">{BRAND.worldName}</span>
        </div>
        <div className="hud-actions">
          <button
            className="btn btn-small"
            onClick={() => {
              resumeAudio()
              setSoundOn(!soundOn)
            }}
            aria-pressed={soundOn}
          >
            Sound {soundOn ? 'on' : 'off'}
          </button>
          <button className="btn btn-small btn-accent" onClick={() => setBookOpen(true)}>
            Read the Brand Book
          </button>
        </div>
      </header>

      {prompt && hintDismissed && !bookOpen && !panel && (
        <div className="hud-prompt" role="status">
          {prompt}
        </div>
      )}

      <div className="hud-tray" aria-label={BRAND.tokenName}>
        <span className="tray-title">{BRAND.tokenName}</span>
        <div className="tray-slots">
          {STATION_IDS.map((id) => (
            <span
              key={id}
              className={tokens[id] ? 'token-slot is-collected' : 'token-slot'}
              title={STATION_META[id].label}
            >
              <span className="token-dot" />
              {STATION_META[id].label}
            </span>
          ))}
        </div>
        {unlocked && <span className="tray-unlocked">The Bindery is open</span>}
      </div>

      <div className="hud-controls" aria-hidden="true">
        <span>WASD walk</span>
        <span>E interact</span>
        <span>Esc book</span>
      </div>

      <Hint />
      <StationPanel />
      <BrandBook />
    </div>
  )
}
