# MLTools mathematical and visual standard

## Equations
Use native structured MathML, with fractions, roots, indexed variables and aligned derivations. Use mtext only for words. Scalars italic, vectors and matrices bold, named operators upright. Explain assumptions. Sequence: intuition, key equation, symbol guide, derivation, numerical example, optional code. Number key equations only.

## Diagrams
Use blue #174a8b for primary data/model, red #b7151c for errors or contrast, gold #916719 for reference, teal #176477 for secondary quantities, grey #52647d for neutral labels. Grid #e1e5eb. Pair colour with labels, shapes or line patterns. Preserve established class meanings.

Six families: geometry (equal scales when distance matters), distributions (label density/probability and units), optimisation (loss and iteration axes), networks (directional edges and node labels), sequences (time axis and state/observation distinction), architectures (label tensor shapes and information flow).

SVG: explicit viewBox, accessible name, labels, units, legend as appropriate. Canvas: preserve backing dimensions and pointer coordinate mapping. Do not blindly recolour or resize existing plots. Use shared CSS and optional deferred JS.

## Validation
Test slider extremes, reset, mobile layout, keyboard controls, notebook code and mathematical consistency. Shared styling does not imply every legacy diagram or equation has been individually migrated. Use LaTeX in notebook Markdown and consistent plot labels.