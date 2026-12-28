# EngChou

This static app runs in your browser. Files stay in browser storage for this site and device. Use exports before clearing browser data. On a different domain, your old history will not appear automatically. Import JSON on the solver re-evaluates an individual formula. It does not import an entire report.

## Run a local copy

Extract the ZIP. Open dist/index.html directly, or run the following from the extracted folder with Python 3 installed.

    python3 -m http.server 8080 --bind 127.0.0.1 --directory dist

Open http://127.0.0.1:8080 on that computer. On Windows, use py in place of python3. This does not affect Home Assistant. The hosted site runs separately from the Raspberry Pi. It has no connection to your home network or sensors.

## Change it

- dist/modules.js holds the added calculators. Copy the kinetic energy entry inside the array, separated by a comma. Give it a unique lowercase id, a name, a category and a formula. Each field specifies key, label, unit and initial number. calculate receives those keys and returns result, unit, steps and assumptions. Throw an Error for invalid values. Only edit this file with trusted JavaScript.
- dist/studio.js contains the plot, solver interface, expression parser and report controls. dist/index.html holds the original engineering functions and remaining views.
- dist/studio.css sets the appearance. base.css is precompiled Tailwind 3.4.17. Use ordinary CSS for new styles. Nerdamer 1.1.13 and the Inter and JetBrains Mono webfonts are included with their licenses.
- Run node check.cjs in this directory for the math checks. No npm install needed.
- Use python3 package.py after editing to rebuild the source download. Upload dist as the static web root on a host you control. The hosted private copy uses the site's own publishing workflow. Editing a downloaded copy does not change the hosted copy.
- For sharing, review access permissions and the contents of the source download first. Do not put personal data or passwords in the code.

## Calculation limits

Use for learning and preliminary calculations. Independent checking is necessary for design decisions. Trigonometric inputs use radians. For standalone arithmetic, 1x1000 means multiplication. Use * explicitly for products and an equals sign for equations. The symbolic solver targets the first unknown. Numerical substitution checks individual roots within an absolute tolerance of 1e-6, not completeness. The graph samples left minus right and can miss discontinuities. The PDE tool covers selected flow benchmarks only. Dew point uses typed inputs. Word downloads use Word-compatible HTML, and PDF uses the print dialog.
##Sceenshots##

<img width="1247" height="925" alt="Engchou4" src="https://github.com/user-attachments/assets/8c3b7b72-3763-46af-a617-4dfd592ac0d3" />
<img width="1243" height="968" alt="Engchou3" src="https://github.com/user-attachments/assets/5a5d2dba-3cec-4982-88c1-32bb4158dcd3" />
<img width="1233" height="956" alt="engchou2" src="https://github.com/user-attachments/assets/dd97cf13-09c2-42c9-b0ec-00e20bcd561e" />
<img width="1233" height="962" alt="Engchou1" src="https://github.com/user-attachments/assets/648a93fe-7fa3-491f-b659-47f0491895e8" />
