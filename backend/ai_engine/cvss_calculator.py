def calculate_cvss(av: str, ac: str, pr: str, ui: str, c: str, i: str, a: str) -> float:

    av_weights  = {"N": 0.85, "A": 0.62, "L": 0.55, "P": 0.2}
    ac_weights  = {"L": 0.77, "H": 0.44}
    pr_weights  = {"N": 0.85, "L": 0.62, "H": 0.27}
    ui_weights  = {"N": 0.85, "R": 0.62}
    cia_weights = {"H": 0.56, "L": 0.22, "N": 0.00}

    exploitability = (
        av_weights[av] *
        ac_weights[ac] *
        pr_weights[pr] *
        ui_weights[ui] *
        8.22
    )

    impact = 1 - (
        (1 - cia_weights[c]) *
        (1 - cia_weights[i]) *
        (1 - cia_weights[a])
    )

    score = round(min(exploitability + impact * 6.42, 10), 1)
    return score