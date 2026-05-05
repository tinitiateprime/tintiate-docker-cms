import { useEffect, useMemo, useState } from 'react';

let mermaidConfigured = false;

export default function MermaidDiagram({ chart }) {
  const diagramId = useMemo(() => `mermaid-${Math.random().toString(36).slice(2)}`, []);
  const [state, setState] = useState({ status: 'loading', svg: '', error: '' });

  useEffect(() => {
    let active = true;

    async function renderDiagram() {
      setState({ status: 'loading', svg: '', error: '' });

      try {
        const { default: mermaid } = await import('mermaid');

        if (!mermaidConfigured) {
          mermaid.initialize({
            startOnLoad: false,
            securityLevel: 'strict',
            theme: 'base',
            themeVariables: {
              primaryColor: '#dff1ed',
              primaryTextColor: '#20241f',
              primaryBorderColor: '#0e6f66',
              lineColor: '#626b60',
              tertiaryColor: '#ffffff',
              fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
            },
          });
          mermaidConfigured = true;
        }

        const { svg } = await mermaid.render(diagramId, chart);

        if (active) {
          setState({ status: 'ready', svg, error: '' });
        }
      } catch (error) {
        if (active) {
          setState({
            status: 'error',
            svg: '',
            error: error instanceof Error ? error.message : 'Unable to render Mermaid diagram.',
          });
        }
      }
    }

    renderDiagram();

    return () => {
      active = false;
    };
  }, [chart, diagramId]);

  if (state.status === 'loading') {
    return <div className="mermaid-diagram mermaid-loading">Rendering diagram...</div>;
  }

  if (state.status === 'error') {
    return (
      <div className="mermaid-diagram mermaid-error">
        <p>Unable to render Mermaid diagram.</p>
        <pre><code>{chart}</code></pre>
      </div>
    );
  }

  return (
    <div
      className="mermaid-diagram"
      dangerouslySetInnerHTML={{ __html: state.svg }}
    />
  );
}
