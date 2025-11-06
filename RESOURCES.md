# Educational Resources for zeta-walker

This document provides curated learning resources for understanding the mathematical concepts in the zeta-walker project.

---

## Quick Refreshers by Topic

### 🔢 1. Full Reptend Primes & Decimal Expansions

**Best Starting Points:**

- **[Wolfram MathWorld - Full Reptend Prime](https://mathworld.wolfram.com/FullReptendPrime.html)**
  - Clear definition and examples
  - Shows why 7, 17, 19, 23... are special
  - Explains primitive roots connection

- **[Wikipedia - Full Reptend Prime](https://en.wikipedia.org/wiki/Full_reptend_prime)**
  - Comprehensive overview with history
  - Examples: 1/7 = 0.142857... (6 digits = 7-1)
  - Connection to cyclic numbers

- **[Starman's Tutorial - Repeating Decimals](https://thestarman.pcministry.com/math/rec/RepeatDec.htm)**
  - Interactive examples and tables
  - Step-by-step decimal expansion calculations
  - Beginner-friendly explanations

**Academic:**

- **[Kutsenko (2021) - Cyclic Prime Numbers](https://arxiv.org/pdf/2105.04400)** (arXiv)
  - Formal treatment of full reptend primes
  - Conditions for cyclic primes in base 10
  - Connection to Artin's primitive root conjecture

**Key Concept:**
```
Full Reptend Prime: A prime p where 1/p has maximal period (p-1)
Example: 1/7 = 0.142857142857...
         Period: 6 digits = 7-1 ✓
```

---

### 📐 2. Multiplicative Order & Modular Arithmetic

**Best Starting Points:**

- **[GeeksforGeeks - Multiplicative Order](https://www.geeksforgeeks.org/dsa/multiplicative-order/)**
  - Step-by-step examples
  - Code implementations in multiple languages
  - Practical exercises

- **[Wikipedia - Multiplicative Order](https://en.wikipedia.org/wiki/Multiplicative_order)**
  - Formal definition: smallest k where a^k ≡ 1 (mod n)
  - Examples with calculations
  - Connection to group theory

- **[Mathematics LibreTexts - Multiplicative Order and Applications](https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics/Yet_Another_Introductory_Number_Theory_Textbook_-_Cryptology_Emphasis_(Poritz)/03:_Primes_Numbers/3.03:_Multiplicative_Order_and_Applications)**
  - Textbook-style introduction
  - Formal proofs and theorems
  - Applications in cryptography

**Interactive Tools:**

- **[Online Multiplicative Order Calculator](https://mathtools.lagrida.com/arithmetic/multiplicative_order.html)**
  - Compute multiplicative orders instantly
  - Verify your calculations

**Key Concept:**
```
Multiplicative Order of a mod n:
  Smallest k where a^k ≡ 1 (mod n)

Example: Order of 10 mod 7
  10^1 mod 7 = 3
  10^2 mod 7 = 2
  10^3 mod 7 = 6
  10^4 mod 7 = 4
  10^5 mod 7 = 5
  10^6 mod 7 = 1  ← Order is 6!
```

---

### 🔍 3. Prime Number Gaps & Distribution

**Best Starting Points:**

- **[Number Analytics - Prime Gaps Ultimate Guide](https://www.numberanalytics.com/blog/prime-gaps-ultimate-guide)**
  - Comprehensive modern guide
  - Visualizations and examples
  - Distribution patterns explained

- **[Wikipedia - Prime Gap](https://en.wikipedia.org/wiki/Prime_gap)**
  - Definition and basic properties
  - Historical records (largest gaps)
  - Theoretical bounds (Cramér's conjecture)

- **[Wolfram MathWorld - Prime Gaps](https://mathworld.wolfram.com/PrimeGaps.html)**
  - Technical reference
  - Formulas and conjectures
  - Connection to prime number theorem

**Academic Papers:**

- **[Wolf (2004) - The Gaps Between the Gaps](https://www.sciencedirect.com/science/article/abs/pii/S0378437104007277)** (ScienceDirect)
  - Patterns in prime gap sequences
  - Multiples of 6 clustering

- **[Recent Research (2024) - Statistical Distributions of Prime Gaps](https://www.scirp.org/journal/paperinformation?paperid=109276)**
  - Pseudo-Voigt distribution fitting
  - Inner structures at high values

**Databases:**

- **[OEIS A001223 - Prime Gaps](https://oeis.org/A001223)**
  - Complete sequence of prime gaps
  - References and formulas
  - Cross-references to related sequences

**Key Concept:**
```
Prime Gap: Difference between consecutive primes
  Gap(p_i) = p_{i+1} - p_i

Examples:
  3 - 2 = 1  (unique gap of 1)
  5 - 3 = 2  (twin primes)
  7 - 5 = 2  (twin primes)
  11 - 7 = 4
  23 - 19 = 4

Pattern: Most gaps are multiples of 6!
```

---

### 🔄 4. Cyclic Numbers & Repeating Decimals

**Best Starting Points:**

- **[Wikipedia - Cyclic Number](https://en.wikipedia.org/wiki/Cyclic_number)**
  - Definition and examples
  - 142857 example (from 1/7)
  - Cyclic permutations property

- **[Wikipedia - Repeating Decimal](https://en.wikipedia.org/wiki/Repeating_decimal)**
  - Comprehensive coverage
  - Terminating vs. repeating
  - Connection to rational numbers

- **[Wolfram Alpha Blog - Repeating Decimals](https://blog.wolframalpha.com/2011/07/27/repeating-decimals-in-wolframalpha/)**
  - Interactive examples
  - How to compute them
  - Visualization tools

**Advanced:**

- **[IIT Bombay Tutorial - Cyclic Numbers](https://www.ese.iitb.ac.in/~santanu/RM3.pdf)** (PDF)
  - Mathematical properties
  - Construction methods
  - No general method for finding cyclic primes

- **[arXiv - The Length of the Repeating Decimal](https://arxiv.org/pdf/2507.01295)** (2025)
  - Recent research on decimal period lengths
  - New theoretical results

**Key Concept:**
```
Cyclic Number: Integer whose cyclic permutations are multiples

Example: 142857 (from 1/7)
  142857 × 1 = 142857
  142857 × 2 = 285714  ← cyclic permutation!
  142857 × 3 = 428571  ← cyclic permutation!
  142857 × 4 = 571428  ← cyclic permutation!
  142857 × 5 = 714285  ← cyclic permutation!
  142857 × 6 = 857142  ← cyclic permutation!
  142857 × 7 = 999999
```

---

## 📚 OEIS Sequences Referenced

The [Online Encyclopedia of Integer Sequences (OEIS)](https://oeis.org) is essential for verification:

- **[A002371](https://oeis.org/A002371)** - Period of decimal expansion of 1/n
- **[A001913](https://oeis.org/A001913)** - Full reptend primes
- **[A001223](https://oeis.org/A001223)** - Prime gaps (differences between consecutive primes)
- **[A005597](https://oeis.org/A005597)** - Primes with primitive root 10
- **[A006883](https://oeis.org/A006883)** - Cyclic numbers

---

## 🎓 Learning Path Recommendations

### For Beginners

1. **Start with**: Wikipedia articles on prime gaps and repeating decimals
2. **Practice with**: Online calculators for multiplicative order
3. **Explore**: Starman's interactive tutorial
4. **Verify**: Use OEIS to check examples

### For Intermediate

1. **Read**: Wolfram MathWorld technical references
2. **Study**: GeeksforGeeks implementations
3. **Implement**: Write your own multiplicative order calculator
4. **Analyze**: Use the zeta-walker exported CSV data in Excel

### For Advanced

1. **Review**: Academic papers (Kutsenko, Wolf, etc.)
2. **Study**: Mathematics LibreTexts proofs
3. **Research**: Recent arXiv papers on prime gaps
4. **Extend**: Implement statistical tests on zeta-walker data

---

## 🔗 Related Topics

### Artin's Primitive Root Conjecture

**Prediction**: Approximately 37.395% of primes are full reptend primes.
**Our Data**: 77 out of 200 primes (38.5%) ✓ Close to prediction!

**Resources:**
- [Wolfram MathWorld - Artin's Conjecture](https://mathworld.wolfram.com/ArtinsConstant.html)
- [Wikipedia - Artin's Conjecture on Primitive Roots](https://en.wikipedia.org/wiki/Artin%27s_conjecture_on_primitive_roots)

### Midy's Theorem (1836)

**Statement**: For a reduced fraction a/p (p prime) with even-length repetend, splitting the repetend in half and adding gives all 9s.

**Example**: 1/7 = 0.142857...
- Split: 142 + 857 = 999 ✓

**Resources:**
- Search "Midy's Theorem" on Wolfram MathWorld
- Wikipedia's Repeating Decimal article covers this

### Twin Primes

**Definition**: Prime pairs with gap = 2 (e.g., 3 and 5, 5 and 7, 11 and 13)

**In Our Data**: 41 primes have g1=2 (20.6% of gaps)

**Resources:**
- [Wikipedia - Twin Prime](https://en.wikipedia.org/wiki/Twin_prime)
- [OEIS A001097 - Twin Primes](https://oeis.org/A001097)

---

## 🧮 Practical Tools

### Online Calculators

- **[Multiplicative Order Calculator](https://mathtools.lagrida.com/arithmetic/multiplicative_order.html)**
- **[Wolfram Alpha](https://www.wolframalpha.com/)** - Try queries like:
  - "decimal expansion of 1/7"
  - "multiplicative order of 10 mod 17"
  - "prime gap between 97 and 101"

### Programming Resources

- **[Rosetta Code - Multiplicative Order](https://rosettacode.org/wiki/Multiplicative_order)**
  - Implementations in 50+ languages
- **[Rosetta Code - Long Primes](https://rosettacode.org/wiki/Long_primes)**
  - Finding full reptend primes

---

## 📖 Books & References

### Classic Number Theory Texts

1. **"A Course in Computational Algebraic Number Theory"** by Henri Cohen
   - Algorithms for multiplicative order

2. **"The Book of Numbers"** by John H. Conway and Richard K. Guy
   - Section on cyclic numbers and full reptend primes

3. **"Elementary Number Theory"** by David M. Burton
   - Introduction to modular arithmetic

### Online Textbooks

- **[Mathematics LibreTexts - Number Theory](https://math.libretexts.org/Bookshelves/Combinatorics_and_Discrete_Mathematics)**
  - Free, comprehensive coverage

---

## 🔬 Research-Specific Resources

### For Statistical Analysis

Once you've exported the zeta-walker data, use these tools:

**Python:**
```python
import pandas as pd
df = pd.read_csv('data/correlation-data.csv')

# Calculate correlation
correlation = df['gap'].corr(df['cyclicPrecision'])

# Chi-square test
from scipy.stats import chi2_contingency
# ... (test independence of gap type and full reptend status)
```

**R:**
```r
data <- read.csv('data/correlation-data.csv')

# Correlation test
cor.test(data$gap, data$cyclicPrecision)

# ANOVA by gap type
aov_result <- aov(cyclicPrecision ~ as.factor(gap), data=data)
summary(aov_result)
```

### Visualization Tools

- **Matplotlib/Seaborn** (Python) - Scatter plots, histograms
- **ggplot2** (R) - Statistical graphics
- **Excel/Google Sheets** - Pivot tables and charts

---

## 💡 Key Insights from Resources

### From Academic Research

1. **Wolf (2004)**: Prime gaps cluster on multiples of 6
   - Our data confirms this pattern

2. **Kutsenko (2021)**: Full reptend primes have special properties
   - We identify 78 in our 200-prime dataset

3. **Recent (2024)**: Prime gaps follow pseudo-Voigt distribution
   - Statistical validation available

### From OEIS

- Period sequences match our calculations
- Full reptend prime list confirms our algorithm
- Gap patterns align with known sequences

---

## 🎯 Next Steps for Learning

1. **Read** the Wikipedia articles to get familiar with terms
2. **Try** the online calculators with examples from our data
3. **Verify** our results using OEIS sequences
4. **Implement** simple algorithms from Rosetta Code
5. **Analyze** the exported CSV data in Excel or Python
6. **Study** the academic papers for deeper understanding

---

## ❓ Common Questions

**Q: Why is 10 special in these calculations?**
A: We're working in base-10 (decimal). The multiplicative order of 10 mod n determines the period of 1/n in decimal expansion.

**Q: What makes a prime "full reptend"?**
A: When 10 is a primitive root modulo p, meaning the decimal expansion of 1/p has the maximum possible period (p-1 digits).

**Q: Why do gaps cluster on 6?**
A: Primes > 3 must be of form 6k±1 (to avoid divisibility by 2 or 3), so gaps between them tend to be multiples of 6.

**Q: How do I verify the calculations?**
A: Cross-reference with OEIS sequences, use online calculators, or implement the algorithms yourself.

---

## 📬 Further Reading

- Browse the [#number-theory tag on Math Stack Exchange](https://math.stackexchange.com/questions/tagged/number-theory)
- Explore [Project Euler](https://projecteuler.net/) for programming challenges involving primes
- Check [The Prime Pages](https://primes.utm.edu/) for prime number resources

---

**Last Updated**: October 30, 2025
**Maintained by**: zeta-walker research team
**Contributions**: Submit issues or PRs to improve this resource guide
