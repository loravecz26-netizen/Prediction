#!/usr/bin/env python3
"""Oracle CLI — run predictions from the terminal."""
import os
import sys
import json
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))

import click
from dotenv import load_dotenv
load_dotenv()

try:
    from rich.console import Console
    from rich.panel import Panel
    from rich.table import Table
    from rich.progress import Progress, SpinnerColumn, TextColumn
    RICH = True
except ImportError:
    RICH = False

console = Console() if RICH else None


def print_header():
    if RICH:
        console.print(Panel.fit(
            '[bold blue]◈ ORACLE[/bold blue] — AI Prediction Engine',
            border_style='blue',
        ))
    else:
        print('\n=== ORACLE — AI Prediction Engine ===\n')


def print_result(topic: str, result: dict):
    prediction = result.get('prediction', {})
    candidates = result.get('candidates', [])
    betting = result.get('bettingAnalysis', {})

    if RICH:
        console.print(f'\n[bold]Topic:[/bold] {topic}')
        console.print(
            Panel(
                f"[bold green]{prediction.get('primary', 'Unknown')}[/bold green]\n"
                f"Confidence: [cyan]{prediction.get('confidence', 0)}%[/cyan] "
                f"({prediction.get('confidenceLabel', '')})\n"
                f"Range: {prediction.get('range', '')}",
                title='Prediction',
                border_style='green',
            )
        )

        if candidates:
            table = Table(title='Candidate Rankings')
            table.add_column('Candidate', style='cyan')
            table.add_column('Probability', justify='right')
            table.add_column('Odds', justify='right')
            for c in sorted(candidates, key=lambda x: x.get('probability', 0), reverse=True):
                table.add_row(
                    c['name'],
                    f"{c.get('probability', 0):.1f}%",
                    str(c.get('odds', '—')),
                )
            console.print(table)

        if betting.get('recommendation'):
            console.print(
                Panel(
                    f"[bold]{betting['recommendation']}[/bold]\n"
                    f"Value: {betting.get('valueRating', '—')} | "
                    f"Kelly: {betting.get('kellyFraction', 0)*100:.1f}% | "
                    f"EV: {betting.get('expectedValue', 0):+.3f}",
                    title='Betting Analysis',
                    border_style='yellow',
                )
            )
    else:
        print(f'\nTopic: {topic}')
        print(f"Prediction: {prediction.get('primary', 'Unknown')}")
        print(f"Confidence: {prediction.get('confidence', 0)}%")
        for c in sorted(candidates, key=lambda x: x.get('probability', 0), reverse=True):
            print(f"  {c['name']}: {c.get('probability', 0):.1f}%")
        if betting.get('recommendation'):
            print(f"\nBetting: {betting['recommendation']}")


@click.group()
def cli():
    """Oracle — AI-Powered Universal Prediction Engine"""
    pass


@cli.command()
@click.argument('topic')
@click.option('--json-output', is_flag=True, help='Output raw JSON')
@click.option('--save', is_flag=True, help='Save result to file')
def predict(topic: str, json_output: bool, save: bool):
    """Run a full prediction pipeline for TOPIC."""
    print_header()

    if not os.getenv('ANTHROPIC_API_KEY'):
        click.echo('Error: ANTHROPIC_API_KEY environment variable is not set.', err=True)
        sys.exit(1)

    from agents.architect import design_architecture
    from agents.data_gatherer import gather_data
    from agents.model_runner import ModelRunner

    steps = [
        ('Architecture', design_architecture, [topic]),
        ('Data Gathering', None, None),
        ('Model Running', None, None),
    ]

    if RICH:
        with Progress(SpinnerColumn(), TextColumn('[progress.description]{task.description}'), console=console) as progress:
            task = progress.add_task('Designing architecture...', total=None)
            architecture = design_architecture(topic)

            progress.update(task, description='Gathering data...')
            data_findings = gather_data(architecture)

            progress.update(task, description='Running model...')
            runner = ModelRunner(architecture=architecture, data_findings=data_findings, user_inputs={})
            backend_result = runner.execute()
    else:
        print('Designing architecture...')
        architecture = design_architecture(topic)
        print('Gathering data...')
        data_findings = gather_data(architecture)
        print('Running model...')
        runner = ModelRunner(architecture=architecture, data_findings=data_findings, user_inputs={})
        backend_result = runner.execute()

    # Build a simplified result from backend output
    candidates = [
        {'name': name, 'probability': prob, 'odds': f'+{int(1/max(prob/100, 0.01)*100-100)}'}
        for name, prob in sorted(
            backend_result.get('probabilities', {}).items(),
            key=lambda x: x[1], reverse=True
        )
    ]

    kelly_top = backend_result.get('kellyAnalysis', [{}])[0] if backend_result.get('kellyAnalysis') else {}
    result = {
        'prediction': {
            'primary': backend_result.get('winner', 'Unknown'),
            'confidence': int(backend_result.get('winnerProbability', 0)),
            'confidenceLabel': 'High' if backend_result.get('winnerProbability', 0) >= 60 else 'Moderate',
            'range': f"Based on {backend_result.get('primaryModel', 'ensemble model')}",
        },
        'candidates': candidates,
        'bettingAnalysis': {
            'recommendation': f"Top value bet: {backend_result.get('winner', 'Unknown')}",
            'valueRating': 'Good',
            'kellyFraction': kelly_top.get('recommended', 0),
            'expectedValue': kelly_top.get('expectedValue', 0),
        },
    }

    if json_output:
        click.echo(json.dumps(result, indent=2))
    else:
        print_result(topic, result)

    if save:
        filename = f"oracle_{topic[:30].replace(' ', '_')}.json"
        with open(filename, 'w') as f:
            json.dump({'topic': topic, 'architecture': architecture, 'result': result}, f, indent=2)
        click.echo(f'\nSaved to {filename}')


@cli.command()
def models():
    """List available statistical models."""
    models_list = [
        ('Monte Carlo Simulation', 'High uncertainty, many variables', 'sports, finance'),
        ('Bayesian Network', 'Conditional events, multi-round', 'tournaments, elections'),
        ('ELO Rating System', 'Head-to-head competitive', 'sports rankings'),
        ('Logistic Regression', 'Binary outcomes, ranked selection', 'win/loss, pass/fail'),
        ('Weighted Ensemble', 'Multi-factor, heterogeneous data', 'any domain'),
    ]

    if RICH:
        table = Table(title='Available Statistical Models')
        table.add_column('Model', style='cyan')
        table.add_column('Best For')
        table.add_column('Domains', style='yellow')
        for name, desc, domains in models_list:
            table.add_row(name, desc, domains)
        console.print(table)
    else:
        for name, desc, domains in models_list:
            print(f'{name}: {desc} ({domains})')


if __name__ == '__main__':
    cli()
