/* Original topic-specific MLTools orientation material. No model training or user data. */
(function(root){'use strict';const data={
  "intelligence": {
    "examples": [["automation", "Train a fan"], ["representation", "Encode a letter"], ["ml-public", "Predict a flower"], ["historical-perspective", "Explore AI history"]],
    "tutorial": "tutorials/intelligence.pdf",
    "idea": "Intelligence is more than producing a correct answer. A system observes, represents, learns, reasons, acts and adapts; each capability needs evidence, not merely an impressive demonstration.",
    "uses": "Automation, scientific decision-making, perception and adaptive agents.",
    "anatomy": [
      "Observations and experience",
      "Representations, rules or learned models",
      "Predictions, reasoning or actions"
    ],
    "outcomes": [
      "Distinguish a fixed rule from a system that learns from examples.",
      "Explain how numerical representations retain or lose information.",
      "Recognise shortcuts and distinguish prediction from reasoning and action.",
      "Describe a fair test of learning on unfamiliar observations."
    ],
    "vocab": [
      [
        "Representation",
        "A numerical or symbolic description of an observation."
      ],
      [
        "Learning",
        "Changing a model using experience or data."
      ],
      [
        "Generalisation",
        "Performing a task on new observations."
      ],
      [
        "Agency",
        "Choosing actions that affect an environment."
      ]
    ],
    "builds": [
      "python-foundations"
    ],
    "next": [
      "data-splitting",
      "knn",
      "neural-networks",
      "reinforcement-learning"
    ],
    "question": "An automatic fan switches on at a fixed temperature. What evidence would show that it has learned rather than simply followed a rule?",
    "answer": "Show that a learning mechanism changes its decision rule using experience and improves on appropriate unseen cases. A preprogrammed threshold alone is not evidence of learning."
  },
  "data-splitting": {
    "idea": "A model should learn from one set of observations, be selected using another, and be evaluated on observations it has not used for either purpose.",
    "uses": "Reliable prediction studies, benchmark comparisons and clinical or scientific validation.",
    "anatomy": [
      "Examples, features and target labels",
      "Training-only preprocessing, model fitting and validation",
      "An estimate of generalisation on a reserved test set"
    ],
    "outcomes": [
      "Explain the roles of training, validation and test data.",
      "Recognise leakage through preprocessing or repeated test tuning.",
      "Compare hold-out validation and K-fold cross-validation.",
      "Choose a split that respects groups, time and class balance."
    ],
    "vocab": [
      [
        "Feature",
        "A measured input to a model."
      ],
      [
        "Target",
        "The quantity or class to predict."
      ],
      [
        "Leakage",
        "Information unavailable at prediction time entering fitting or selection."
      ],
      [
        "Cross-validation",
        "Repeated fitting and validation using different training folds."
      ]
    ],
    "builds": [
      "intelligence",
      "statistics-inference"
    ],
    "next": [
      "knn",
      "regularisation",
      "model-comparison"
    ],
    "question": "Why can a model score perfectly on its training set but fail on a new dataset?",
    "answer": "It may memorise sample-specific patterns rather than a relationship that generalises. Independent evaluation and a suitable split are needed to measure this."
  },
  "knn": {
    "examples": [
      ["lab","Try the flower vote"],
      ["choose-k","Choose K"],
      ["applied-practice","Predict a length"],
      ["ml-public","Test a model"]
    ],
    "tutorial": "tutorials/knn.pdf",
    "idea": "Three nearby flowers give one answer. Ask two more and the result can change. Find out who gets a vote, how to measure similarity and how to check a prediction.",
    "uses": "Similarity-based classification, regression and simple local baselines.",
    "anatomy": [
      "Training examples, their labels and a new query",
      "Stored examples, a distance rule and neighbourhood size K",
      "A vote, class score or local average"
    ],
    "outcomes": [
      "Calculate distances and identify the K nearest neighbours.",
      "Explain how K changes the smoothness of predictions.",
      "Recognise why feature scaling matters for distance.",
      "Select K using validation rather than the final test set."
    ],
    "vocab": [
      [
        "Neighbour",
        "A training example close to a query under a chosen metric."
      ],
      [
        "K",
        "The number of neighbours used."
      ],
      [
        "Distance metric",
        "A rule for measuring dissimilarity."
      ],
      [
        "Scaling",
        "Putting features on comparable numerical scales."
      ]
    ],
    "builds": [
      "data-splitting",
      "linear-algebra"
    ],
    "next": [
      "linear-regression",
      "clustering",
      "anomaly-detection"
    ],
    "question": "If one measurement is multiplied by 100 while others remain unchanged, can KNN predictions change even though the observations describe the same objects?",
    "answer": "Yes. An unscaled distance can become dominated by that measurement, changing the neighbours. Fit appropriate scaling on training data only."
  },
  "linear-regression": {
    "idea": "Fit a straight line or hyperplane to predict a numerical outcome by reducing the squared differences between predictions and observed targets.",
    "uses": "Calibration curves, quantitative prediction, trend estimation and baseline regression.",
    "anatomy": [
      "Numeric features and continuous targets",
      "Coefficients and an intercept",
      "A numerical prediction and residual"
    ],
    "outcomes": [
      "Interpret a coefficient and intercept in a fitted model.",
      "Calculate a prediction, residual and squared error.",
      "Explain least squares and gradient-based fitting.",
      "Recognise nonlinear mismatch and evaluate unseen observations."
    ],
    "vocab": [
      [
        "Coefficient",
        "A change in the predicted value per unit change of a feature, holding others fixed."
      ],
      [
        "Intercept",
        "The prediction when all inputs are zero."
      ],
      [
        "Residual",
        "Observed value minus fitted prediction."
      ],
      [
        "Loss",
        "A numerical measure of prediction error."
      ]
    ],
    "builds": [
      "data-splitting",
      "linear-algebra"
    ],
    "next": [
      "logistic-regression",
      "regularisation",
      "gaussian-processes"
    ],
    "question": "Why is a line with small training error not necessarily a causal explanation?",
    "answer": "The fitted association can reflect confounding, selection or other structure. A causal interpretation requires additional assumptions or a suitable design."
  },
  "logistic-regression": {
    "examples": [
      ["linear", "Will I pass?"],
      ["threshold", "Count the mistakes"],
      ["fruit", "Is this an apple?"],
      ["har", "Recognise movement"]
    ],
    "tutorial": "tutorials/logistic-regression.pdf",
    "idea": "A student studies for four hours. The model gives a 73% chance of passing. Would you take the same decision at a threshold of 50% and 80%? Try changing one number at a time.",
    "uses": "Spam detection, risk prediction and interpretable classification baselines.",
    "anatomy": [
      "Features and class labels",
      "Coefficients, intercept and a logistic probability model",
      "Class probabilities and thresholded decisions"
    ],
    "outcomes": [
      "Calculate a sigmoid probability from a score.",
      "Distinguish probability, odds and a classification decision.",
      "Explain cross-entropy and gradient-based fitting.",
      "Describe how changing a threshold affects false positives and false negatives."
    ],
    "vocab": [
      [
        "Logit",
        "The log of odds, represented by a linear score."
      ],
      [
        "Sigmoid",
        "A function mapping a real score to a value between zero and one."
      ],
      [
        "Cross-entropy",
        "A loss penalising low predicted probability for the true class."
      ],
      [
        "Threshold",
        "A cutoff for making a class decision."
      ]
    ],
    "builds": [
      "linear-regression",
      "probability"
    ],
    "next": [
      "classification-evaluation",
      "neural-networks",
      "regularisation"
    ],
    "question": "If we change the decision threshold from 0.5 to 0.8, must the logistic model be retrained?",
    "answer": "No. The fitted probabilities can remain unchanged. The threshold changes the decisions and their associated error rates."
  },
  "bayesian-learning": {
    "idea": "Begin with beliefs about unknown quantities and update them using the evidence supplied by observations and a likelihood model.",
    "uses": "Learning under uncertainty, probabilistic classification and scientific inference.",
    "anatomy": [
      "Prior beliefs, a likelihood and observations",
      "A posterior distribution or a summary such as MAP",
      "Updated probabilities or predictive distributions"
    ],
    "outcomes": [
      "Use Bayes' rule to combine a prior and likelihood.",
      "Distinguish likelihood, posterior, MLE and MAP.",
      "Explain the assumptions behind naive Bayes.",
      "Recognise how priors and model assumptions affect predictions."
    ],
    "vocab": [
      [
        "Prior",
        "A distribution before conditioning on the current observations."
      ],
      [
        "Likelihood",
        "The probability or density of observed data as a function of parameters."
      ],
      [
        "Posterior",
        "The distribution after conditioning on evidence."
      ],
      [
        "Predictive distribution",
        "Uncertainty about a future observation."
      ]
    ],
    "builds": [
      "probability",
      "statistics-inference"
    ],
    "next": [
      "gaussian-processes",
      "probabilistic-graphical-models",
      "hidden-markov-models"
    ],
    "question": "Can a positive test result imply a low probability of the condition even when the test has high sensitivity?",
    "answer": "Yes. The base rate and false-positive rate also determine the posterior probability; sensitivity alone is insufficient."
  },
  "classification-evaluation": {
    "examples": [["ev-framework", "Sort six emails"], ["inbox", "Price mistakes"], ["curves", "Audit 300 scores"], ["ml-public", "Compare six rules"]],
    "tutorial": "tutorials/model-comparison.pdf",
    "idea": "A classifier's scores are not its decisions. Evaluate ranking, thresholds, calibration and errors in the context of the task, prevalence and costs.",
    "uses": "Screening, fraud alerts, spam filtering and fair comparison of classifiers.",
    "anatomy": [
      "True labels and predicted scores on evaluation examples",
      "Confusion counts, curves, calibration and decision metrics",
      "Performance summaries and justified operating thresholds"
    ],
    "outcomes": [
      "Read a confusion matrix and calculate precision and recall.",
      "Explain the effect of a changing decision threshold.",
      "Distinguish ROC-AUC, precision-recall and calibration.",
      "Select metrics suited to class imbalance and costs."
    ],
    "vocab": [
      [
        "Recall",
        "The fraction of actual positives correctly identified."
      ],
      [
        "Precision",
        "The fraction of predicted positives that are correct."
      ],
      [
        "ROC-AUC",
        "A measure of ranking across positive and negative examples."
      ],
      [
        "Calibration",
        "Agreement between predicted probabilities and observed frequencies."
      ]
    ],
    "builds": [
      "logistic-regression",
      "data-splitting"
    ],
    "next": [
      "regularisation",
      "data-ethics-privacy",
      "model-comparison"
    ],
    "question": "A rare-condition classifier predicts every example as negative and achieves 99% accuracy. Is it necessarily useful?",
    "answer": "No. It identifies no positive cases and has zero recall when positives exist. Use metrics and costs suited to the task."
  },
  "regularisation": {
    "idea": "A flexible model can fit accidental patterns in training data. Constrain its parameters or complexity and use validation to find a useful trade-off between fitting and generalising.",
    "uses": "Regression, high-dimensional data and reliable neural-network training.",
    "anatomy": [
      "Training examples, candidate models and validation data",
      "Regularised parameters or selected model complexity",
      "Predictions and a validation-based setting"
    ],
    "outcomes": [
      "Distinguish underfitting from overfitting.",
      "Explain L1 and L2 penalties and their effects.",
      "Interpret learning curves and validation curves.",
      "Choose regularisation without tuning against test data."
    ],
    "vocab": [
      [
        "Overfitting",
        "Fitting sample-specific patterns that do not generalise."
      ],
      [
        "Regularisation",
        "A constraint or penalty favouring less complex solutions."
      ],
      [
        "Lambda",
        "A common symbol for regularisation strength."
      ],
      [
        "Bias–variance trade-off",
        "The relationship between systematic prediction error and sensitivity to samples."
      ]
    ],
    "builds": [
      "linear-regression",
      "data-splitting"
    ],
    "next": [
      "svm",
      "neural-networks",
      "model-comparison"
    ],
    "question": "Why might increasing a penalty raise training error but lower validation error?",
    "answer": "The penalty can prevent fitting accidental variation, reducing error on new examples. Excessive regularisation can instead cause underfitting."
  },
  "decision-trees": {
    "examples": [
      ["game","Identify a flower"],
      ["gain","Split twelve counters"],
      ["lab","Build a tree"],
      ["prune","Remove a branch"]
    ],
    "tutorial": "tutorials/decision-trees.pdf",
    "idea": "Can two questions identify a flower? Follow a single path, discover how a tree learns each cut and test whether a smaller tree predicts more accurately.",
    "uses": "Interpretable classification, numerical prediction and tree-based ensembles.",
    "anatomy": [
      "Features and target labels or values",
      "Split features, thresholds and leaf predictions",
      "A decision path and predicted class or value"
    ],
    "outcomes": [
      "Trace a prediction through a tree.",
      "Calculate impurity or information gain for a simple split.",
      "Explain why deep trees can overfit.",
      "Describe pruning and the difference between one tree and a forest."
    ],
    "vocab": [
      [
        "Node",
        "A decision point in a tree."
      ],
      [
        "Leaf",
        "A terminal node that returns a prediction."
      ],
      [
        "Gini impurity",
        "A measure of class mixture within a node."
      ],
      [
        "Pruning",
        "Removing or limiting branches to reduce complexity."
      ]
    ],
    "builds": [
      "classification-evaluation",
      "information-theory"
    ],
    "next": [
      "ensemble-learning",
      "model-comparison"
    ],
    "question": "Why might a tree with pure training leaves generalise poorly?",
    "answer": "It may have memorised training examples with many specific splits. Validation and depth or pruning constraints help assess whether the splits generalise."
  },
  "ensemble-learning": {
    "examples": [
      ["el-voting","Inspect a parcel"],
      ["el-statistics","Draw twelve tickets"],
      ["el-gradient","Fit a correction"],
      ["experiments","Compare models"]
    ],
    "tutorial": "tutorials/ensemble-learning.pdf",
    "idea": "Three models put the chance of needing an inspection at 51%, 51% and 5%. Should the parcel go through? Count the votes, then average the estimates. Explore when combining models improves a prediction.",
    "uses": "Strong tabular-data baselines, classification and regression.",
    "anatomy": [
      "Training observations and a collection of base learners",
      "A set of fitted predictors, weights or a learned combination",
      "An aggregated class score or numerical prediction"
    ],
    "outcomes": [
      "Compare bagging, random forests and boosting.",
      "Explain why diverse errors can improve averaging.",
      "Distinguish gradient boosting from voting and stacking.",
      "Evaluate ensembles against single-model baselines fairly."
    ],
    "vocab": [
      [
        "Bagging",
        "Fitting learners on resampled data and aggregating them."
      ],
      [
        "Boosting",
        "Sequentially fitting learners to improve the combined model."
      ],
      [
        "Out-of-bag",
        "Examples omitted from a bootstrap training sample."
      ],
      [
        "Stacking",
        "Training a combiner on predictions made without fitting those examples."
      ]
    ],
    "builds": [
      "decision-trees",
      "regularisation"
    ],
    "next": [
      "model-comparison",
      "data-ethics-privacy"
    ],
    "question": "Why does averaging ten identical predictors offer no benefit over using one?",
    "answer": "Their outputs and errors are identical. Averaging reduces variance when errors are not perfectly correlated, not merely when there are more models."
  },
  "svm": {
    "examples": [
      ["road","Plan a road"],
      ["margin","Find three supports"],
      ["lift","Lift the homes"],
      ["challenge","Test two perfect scores"]
    ],
    "tutorial": "tutorials/svm.pdf",
    "idea": "Several roads can divide the same two neighbourhoods. Which one leaves the most room? Move a house to find out which neighbours determine the gap, then explore how a kernel lets the boundary bend.",
    "uses": "Small to medium classification datasets, nonlinear decision boundaries and support vector regression.",
    "anatomy": [
      "Feature vectors and labels",
      "A margin-based decision function, supported by selected training examples",
      "A class score or regression prediction"
    ],
    "outcomes": [
      "Identify a margin and support vectors.",
      "Explain soft margins, slack and the role of C.",
      "Explain how kernels enable nonlinear boundaries.",
      "Compare kernel settings using validation."
    ],
    "vocab": [
      [
        "Margin",
        "The geometric separation from the decision boundary."
      ],
      [
        "Support vector",
        "A training example with nonzero influence in the fitted dual decision function."
      ],
      [
        "Slack",
        "A variable allowing a margin constraint to be violated."
      ],
      [
        "Kernel",
        "A valid similarity-like inner product in a feature space."
      ]
    ],
    "builds": [
      "linear-algebra",
      "regularisation",
      "classification-evaluation"
    ],
    "next": [
      "gaussian-processes",
      "anomaly-detection",
      "model-comparison"
    ],
    "question": "Why can increasing C worsen validation performance even when training violations decrease?",
    "answer": "Larger C penalises violations more strongly relative to margin regularisation. A boundary that fits noise can generalise less well; validation is needed."
  },
  "gaussian-processes": {
    "idea": "Instead of fitting just one function, put a probability distribution over functions. Observations update the distribution to give predictions and uncertainty at new inputs.",
    "uses": "Uncertainty-aware regression, spatial interpolation and scientific surrogate modelling.",
    "anatomy": [
      "Observed input–target pairs, kernel and noise assumptions",
      "A conditional distribution over function values",
      "Posterior mean and predictive uncertainty"
    ],
    "outcomes": [
      "Interpret a kernel as a covariance rule.",
      "Distinguish a prior function distribution from its posterior.",
      "Explain the influence of length scale and observation noise.",
      "Recognise that uncertainty depends on the model assumptions."
    ],
    "vocab": [
      [
        "Covariance kernel",
        "A valid covariance function between input locations."
      ],
      [
        "Prior",
        "A distribution over functions before observing data."
      ],
      [
        "Length scale",
        "A setting controlling how quickly covariance changes with distance."
      ],
      [
        "Posterior variance",
        "Remaining uncertainty about a quantity after conditioning."
      ]
    ],
    "builds": [
      "bayesian-learning",
      "linear-algebra",
      "svm"
    ],
    "next": [
      "time-series",
      "optimisation"
    ],
    "question": "Why can a Gaussian-process prediction be uncertain far from training observations?",
    "answer": "With a local covariance kernel, distant points have weak covariance with observations, so predictions revert towards the prior and uncertainty increases under that model."
  },
  "clustering": {
    "examples": [
      ["cl-steps","Move two depots"],
      ["cl-six","Cut a tree"],
      ["cl-compare","Follow two rings"],
      ["lab","Reveal the flower names"]
    ],
    "tutorial": "tutorials/clustering.pdf",
    "idea": "Find structure in unlabelled observations by defining similarity, density or connectivity. Different clustering objectives can produce different valid descriptions of the same data.",
    "uses": "Exploratory data analysis, grouping images or measurements and hypothesis generation.",
    "anatomy": [
      "Unlabelled feature vectors and a distance or similarity rule",
      "Centres, a hierarchy or density-based groups",
      "Cluster assignments or noise designations"
    ],
    "outcomes": [
      "Explain the assignment and update steps of K-means.",
      "Compare centroid, hierarchical and density-based clustering.",
      "Calculate or interpret a silhouette score.",
      "Recognise that a cluster is not automatically a real-world category."
    ],
    "vocab": [
      [
        "Centroid",
        "The mean feature vector of a group."
      ],
      [
        "Inertia",
        "The sum of squared distances to assigned centres in K-means."
      ],
      [
        "Linkage",
        "A rule for measuring distance between clusters."
      ],
      [
        "Density",
        "Local concentration of observations."
      ]
    ],
    "builds": [
      "knn",
      "linear-algebra"
    ],
    "next": [
      "probabilistic-clustering",
      "dimensionality-reduction",
      "anomaly-detection"
    ],
    "question": "Why can K-means fail to recover two crescent-shaped groups?",
    "answer": "Its nearest-centre partitions favour roughly compact convex groups. A density or connectivity-based method can better express non-convex structure under suitable settings."
  },
  "probabilistic-clustering": {
    "idea": "Represent observations as arising from a mixture of distributions. Estimate component parameters and each observation's probability of belonging to the components.",
    "uses": "Overlapping populations, density estimation and uncertainty-aware clustering.",
    "anatomy": [
      "Unlabelled observations and a mixture model",
      "Component weights, means, covariances and responsibilities",
      "Soft membership probabilities and fitted mixture density"
    ],
    "outcomes": [
      "Distinguish hard cluster assignment from soft membership.",
      "Explain the expectation and maximisation steps of EM.",
      "Interpret Gaussian component shape and mixture weights.",
      "Recognise local optima and sensitivity to assumptions."
    ],
    "vocab": [
      [
        "Mixture",
        "A weighted combination of component distributions."
      ],
      [
        "Responsibility",
        "Conditional probability of a component given an observation."
      ],
      [
        "E-step",
        "Estimate latent membership using current parameters."
      ],
      [
        "M-step",
        "Update parameters to improve the expected complete-data objective."
      ]
    ],
    "builds": [
      "clustering",
      "bayesian-learning"
    ],
    "next": [
      "anomaly-detection",
      "generative-models"
    ],
    "question": "Can an observation belong partly to two fitted Gaussian components?",
    "answer": "Its posterior component probabilities can be split between components. These responsibilities express uncertainty under the mixture, not physical fractions of an object."
  },
  "dimensionality-reduction": {
    "tutorial": "tutorials/dimensionality-reduction.pdf",
    "examples": [
      ["dr-measurements", "Height and arm span"],
      ["face-patches", "Rebuild a portrait"],
      ["image-denoising", "Remove noise"],
      ["height-comparison", "Compare four methods"],
      ["seven-methods", "Digit maps"],
      ["breast-cancer", "Breast cancer maps"]
    ],
    "idea": "What do we want to keep? Start with height and arm span. Explore how each method works, compare maps of the same observations, then try image compression and denoising.",
    "uses": "Visualisation of high-dimensional measurements, compression, denoising and feature extraction.",
    "anatomy": [
      "High-dimensional observations and a representation objective",
      "Projection directions, factors or a nonlinear embedding",
      "Lower-dimensional features or reconstructions"
    ],
    "outcomes": [
      "Explain projection and variance in PCA.",
      "Compare variance, kernel similarities, independent components and distances.",
      "Compare downsampling, PCA reconstruction and denoising using pixel error and structural similarity.",
      "Compare how seven methods, including t-SNE and UMAP, preserve distances and neighbours."
    ],
    "vocab": [
      [
        "Projection",
        "Mapping an observation onto a lower-dimensional subspace."
      ],
      [
        "Principal component",
        "A direction chosen to explain variance in PCA."
      ],
      [
        "Embedding",
        "Coordinates representing an observation in another space."
      ],
      [
        "Reconstruction error",
        "The discrepancy between original and reconstructed observations."
      ]
    ],
    "builds": [
      "linear-algebra",
      "clustering"
    ],
    "next": [
      "representation-learning",
      "anomaly-detection",
      "neural-networks"
    ],
    "question": "Does preserving the largest variance guarantee preservation of the best disease-classification feature?",
    "answer": "No. A low-variance direction may carry discriminative information; PCA uses variance, not target labels."
  },
  "anomaly-detection": {
    "idea": "Identify observations that are unusual relative to a model of normal behaviour. A high anomaly score is a reason to inspect, not proof of an error or rare event.",
    "uses": "Fault monitoring, quality control, exploratory outlier detection and unusual-event triage.",
    "anatomy": [
      "Observations and a definition of normality",
      "Local neighbourhood, density, isolation or reconstruction model",
      "Anomaly scores and optional thresholded alerts"
    ],
    "outcomes": [
      "Distinguish outliers in a fitted dataset from unseen novelty.",
      "Compare distance, density and isolation-based scores.",
      "Explain how threshold and prevalence affect alerts.",
      "Avoid interpreting an anomaly score as a confirmed diagnosis."
    ],
    "vocab": [
      [
        "Outlier",
        "An observation unusual relative to a chosen reference."
      ],
      [
        "Novelty detection",
        "Scoring new observations against a learned normal reference."
      ],
      [
        "LOF",
        "A comparison of local density with neighbouring densities."
      ],
      [
        "Isolation",
        "Separating observations using successive splits."
      ]
    ],
    "builds": [
      "clustering",
      "probabilistic-clustering",
      "svm"
    ],
    "next": [
      "representation-learning",
      "data-ethics-privacy"
    ],
    "question": "Why might an unusual but valid scientific measurement receive a high anomaly score?",
    "answer": "The model measures deviation from its reference, not truth. Rare valid observations, measurement artefacts and distribution shifts can all be unusual."
  },
  "graph-learning": {
    "idea": "Use the pattern of connections as data. Nodes, edges and paths reveal structure that a table of independent observations may miss.",
    "uses": "Network analysis, community discovery, recommendations and relational scientific data.",
    "anatomy": [
      "A graph of nodes, edges and optional features",
      "Connectivity statistics, importance scores or graph embeddings",
      "Rankings, communities, representations or link scores"
    ],
    "outcomes": [
      "Read adjacency matrices and node degrees.",
      "Explain random walks and PageRank.",
      "Distinguish communities from graph embeddings.",
      "Evaluate link prediction without leaking held-out edges."
    ],
    "vocab": [
      [
        "Node",
        "An entity in a graph."
      ],
      [
        "Edge",
        "A connection between two nodes."
      ],
      [
        "Adjacency matrix",
        "A matrix encoding graph connections."
      ],
      [
        "PageRank",
        "An importance measure based on a random-walk model."
      ]
    ],
    "builds": [
      "discrete-mathematics",
      "linear-algebra"
    ],
    "next": [
      "probabilistic-graphical-models",
      "knowledge-graphs"
    ],
    "question": "Can a node with few neighbours be important in a graph?",
    "answer": "Yes. Importance depends on the definition; connections to important nodes or bridging separate regions can matter more than raw degree."
  },
  "probabilistic-graphical-models": {
    "idea": "A graph can describe how random variables depend on one another, making a joint probability model easier to represent and reason about.",
    "uses": "Diagnostic reasoning, structured probabilistic inference and models with latent variables.",
    "anatomy": [
      "Variables, conditional relationships and observed evidence",
      "Probability factors and inferred conditional distributions",
      "Marginal probabilities, updated beliefs or predictions"
    ],
    "outcomes": [
      "Explain graph factorisation and conditional independence.",
      "Calculate a marginal probability by summing hidden possibilities.",
      "Describe explaining away in a Bayesian network.",
      "Distinguish probabilistic relationships from causal claims."
    ],
    "vocab": [
      [
        "Bayesian network",
        "A directed acyclic graph with conditional probability factors."
      ],
      [
        "Factor",
        "A function representing part of a joint distribution."
      ],
      [
        "Marginalisation",
        "Summing or integrating over unobserved variables."
      ],
      [
        "Collider",
        "A node receiving arrows from two or more other nodes."
      ]
    ],
    "builds": [
      "bayesian-learning",
      "graph-learning"
    ],
    "next": [
      "probabilistic-networks",
      "hidden-markov-models",
      "causal-inference"
    ],
    "question": "If two independent causes can produce the same observed effect, can learning about that effect make the causes statistically dependent?",
    "answer": "Yes. Conditioning on a common effect can induce dependence (explaining away), even when the causes were marginally independent."
  },
  "probabilistic-networks": {
    "idea": "Represent a system as switches governed by logical rules. Deterministic or probabilistic updates generate transitions, long-term behaviours and possible responses to interventions.",
    "uses": "Gene regulatory network modelling and qualitative dynamical-system experiments.",
    "anatomy": [
      "Binary states, logical rules and rule probabilities",
      "State-transition structure or inferred rule parameters",
      "State trajectories, attractors and state probabilities"
    ],
    "outcomes": [
      "Calculate a Boolean rule update from a current state.",
      "Identify fixed points and cycles in a state graph.",
      "Explain how probabilistic rules change transition probabilities.",
      "Distinguish a simulated intervention from a validated biological effect."
    ],
    "vocab": [
      [
        "Boolean variable",
        "A variable with values zero and one."
      ],
      [
        "Attractor",
        "A recurrent long-term behaviour such as a fixed point or cycle."
      ],
      [
        "Transition",
        "Movement from one system state to another."
      ],
      [
        "Probabilistic Boolean network",
        "A model that selects among possible logical update rules probabilistically."
      ]
    ],
    "builds": [
      "discrete-mathematics",
      "probabilistic-graphical-models"
    ],
    "next": [
      "time-series",
      "causal-inference"
    ],
    "question": "Can two networks with the same number of switches have different attractors?",
    "answer": "Yes. Their update rules determine the transitions; changing rules or their probabilities can change long-term behaviour."
  },
  "hidden-markov-models": {
    "idea": "Infer an unobserved sequence of states from noisy observations using probabilities of transitions and observations. Keep uncertainty about states separate from a single most probable path.",
    "uses": "Speech and sequence analysis, state segmentation and tracking under noisy measurements.",
    "anatomy": [
      "An ordered observation sequence",
      "Initial, transition and emission probabilities or inferred state beliefs",
      "State probabilities, decoded paths or future predictions"
    ],
    "outcomes": [
      "Distinguish hidden states from emissions.",
      "Read a transition matrix and apply the Markov assumption.",
      "Explain filtering, smoothing and Viterbi decoding.",
      "Recognise when model assumptions about memory are inadequate."
    ],
    "vocab": [
      [
        "Hidden state",
        "An unobserved variable describing the system at a time."
      ],
      [
        "Transition probability",
        "The probability of a next state given the current one."
      ],
      [
        "Emission",
        "An observation generated conditionally on a state."
      ],
      [
        "Viterbi",
        "A dynamic programme for the most probable joint state path."
      ]
    ],
    "builds": [
      "probabilistic-graphical-models",
      "probability"
    ],
    "next": [
      "time-series",
      "neural-sequences"
    ],
    "question": "Is choosing the most probable state at each time always the same as choosing the most probable full sequence?",
    "answer": "No. The joint path must account for transition probabilities between states. Viterbi maximises the probability of the complete path."
  },
  "time-series": {
    "idea": "Time order is information. Use earlier observations and a model of temporal structure to predict future values or understand the evolution of a system.",
    "uses": "Forecasting, sensor data, microscopy trajectories and dynamical-system identification.",
    "anatomy": [
      "Time-ordered measurements and prediction horizon",
      "Trend, seasonality, lag relationships or dynamical parameters",
      "Forecasts, trajectories and uncertainty estimates"
    ],
    "outcomes": [
      "Recognise trend, seasonality and noise.",
      "Compare naive forecasts, smoothing and autoregression.",
      "Explain a simple numerical integration step for a dynamical model.",
      "Evaluate forecasts using only information available at prediction time."
    ],
    "vocab": [
      [
        "Lag",
        "A measurement from an earlier time."
      ],
      [
        "Seasonality",
        "A recurring pattern over a characteristic period."
      ],
      [
        "Autoregression",
        "Prediction using earlier values of the series."
      ],
      [
        "Euler method",
        "A numerical approximation using the current derivative for a time step."
      ]
    ],
    "builds": [
      "statistics-inference",
      "calculus-odes",
      "hidden-markov-models"
    ],
    "next": [
      "neural-sequences",
      "causal-inference",
      "reinforcement-learning"
    ],
    "question": "Why is a random split of heavily overlapping time windows often misleading?",
    "answer": "Nearby windows may share measurements and future information may enter training. A time-respecting split better matches prospective forecasting."
  },
  "causal-inference": {
    "idea": "Prediction asks what is likely to happen; causal inference asks what would change under an intervention. Causal estimates require explicit assumptions or a suitable experimental design.",
    "uses": "Treatment-effect estimation, policy evaluation and scientific intervention studies.",
    "anatomy": [
      "Observed or experimental data, treatment and outcome, causal assumptions",
      "Identified causal quantities and estimated effects under those assumptions",
      "Interventional predictions, effect estimates or justified uncertainty"
    ],
    "outcomes": [
      "Distinguish association, intervention and counterfactuals.",
      "Recognise confounding and read a simple causal graph.",
      "Explain randomisation and adjustment for appropriate covariates.",
      "State the assumptions needed for a causal estimate."
    ],
    "vocab": [
      [
        "Confounder",
        "A variable that creates a noncausal association through common causes."
      ],
      [
        "Intervention",
        "Setting a variable rather than merely observing it."
      ],
      [
        "Potential outcome",
        "An outcome under a specified treatment."
      ],
      [
        "Identification",
        "Expressing a causal quantity using available data and assumptions."
      ]
    ],
    "builds": [
      "probabilistic-graphical-models",
      "statistics-inference"
    ],
    "next": [
      "data-ethics-privacy",
      "model-comparison"
    ],
    "question": "If an observational model predicts recovery accurately from treatment status, does that establish treatment efficacy?",
    "answer": "No. Treatment selection may be confounded. Causal efficacy requires identification assumptions, a suitable design and appropriate estimation."
  },
  "neural-networks": {
    "idea": "A neural network combines weighted sums and nonlinear activations. Training adjusts its weights to reduce prediction error, allowing the model to learn flexible relationships.",
    "uses": "Classification, regression, image analysis and scientific prediction.",
    "anatomy": [
      "Measured features or numerical inputs",
      "Weights and biases, fitted by minimising loss",
      "Class probabilities or numerical predictions"
    ],
    "outcomes": [
      "Explain the role of weights, biases and activations.",
      "Calculate the output of a simple artificial neuron.",
      "Describe loss, gradients and backpropagation.",
      "Explain why nonlinear hidden units can solve XOR."
    ],
    "vocab": [
      [
        "Neuron",
        "A weighted input calculation followed by an activation."
      ],
      [
        "Weight",
        "A parameter controlling the influence of an input."
      ],
      [
        "Bias",
        "An adjustable offset before activation."
      ],
      [
        "Activation",
        "A transformation that can introduce nonlinearity."
      ],
      [
        "Gradient",
        "The direction and rate of local loss change."
      ],
      [
        "Backpropagation",
        "Efficient calculation of gradients through a network."
      ]
    ],
    "builds": [
      "linear-regression",
      "logistic-regression",
      "mathematical-optimisation"
    ],
    "next": [
      "convolutional-learning",
      "neural-sequences",
      "transformers"
    ],
    "question": "Why can nonlinear hidden units solve a problem that a single affine classifier cannot?",
    "answer": "Compositions of affine maps remain affine. Nonlinear activations allow the network to form different responses in different regions, enabling a nonlinear decision boundary."
  },
  "convolutional-learning": {
    "idea": "A convolutional network applies the same small filter across local patches, turning spatial patterns into features and combining those features at larger scales.",
    "uses": "Image recognition, microscopy image analysis and segmentation.",
    "anatomy": [
      "Pixel grids with one or more channels",
      "Shared filter weights and feature transformations",
      "Feature maps, class predictions or pixel labels"
    ],
    "outcomes": [
      "Calculate a filter response on a small pixel patch.",
      "Explain stride, padding and feature-map size.",
      "Distinguish translation equivariance from invariance.",
      "Explain why pooling loses spatial detail and why segmentation needs it."
    ],
    "vocab": [
      [
        "Kernel",
        "A small reusable grid of filter coefficients."
      ],
      [
        "Feature map",
        "The responses of a filter over spatial locations."
      ],
      [
        "Pooling",
        "Summarising local values at reduced resolution."
      ],
      [
        "Receptive field",
        "The input region affecting a feature."
      ],
      [
        "Segmentation",
        "Assigning labels at spatial locations."
      ]
    ],
    "builds": [
      "neural-networks",
      "linear-algebra"
    ],
    "next": [
      "representation-learning",
      "generative-models",
      "foundation-models"
    ],
    "question": "If max pooling gives the same result for two different patches, can upsampling recover their exact original pixels?",
    "answer": "No. Pooling is many-to-one and discards detail. Upsampling restores size, but additional information is needed to recover the positions."
  },
  "neural-sequences": {
    "idea": "Read ordered observations one step at a time and pass an internal state forward. Gated recurrences can control what information is retained or updated.",
    "uses": "Time-series prediction, ordered biological observations and sequence classification.",
    "anatomy": [
      "An ordered sequence of tokens or measurements",
      "Recurrent weights, hidden states and optional learned gates",
      "Sequence labels, state representations or next-step predictions"
    ],
    "outcomes": [
      "Explain why sequence order changes a prediction.",
      "Calculate a simple recurrent state update.",
      "Describe vanishing gradients and the purpose of gates.",
      "Compare RNN, LSTM and GRU at a conceptual level."
    ],
    "vocab": [
      [
        "Hidden state",
        "A numerical representation passed between time steps."
      ],
      [
        "Recurrence",
        "Reusing a state-update rule across positions."
      ],
      [
        "Gate",
        "A learned control on how information is retained or changed."
      ],
      [
        "BPTT",
        "Backpropagation through the unrolled time steps."
      ]
    ],
    "builds": [
      "neural-networks",
      "hidden-markov-models",
      "time-series"
    ],
    "next": [
      "transformers",
      "knowledge-grounded-ai"
    ],
    "question": "Why might a recurrent model forget a signal seen many steps earlier?",
    "answer": "Repeated state transformations can attenuate information and gradients. Gated paths can help retain information, though learned behaviour depends on the model and task."
  },
  "transformers": {
    "idea": "A token compares a query with keys and combines their values, giving a contextual representation. Transformer blocks repeat learned attention and other transformations.",
    "uses": "Language modelling, vision transformers and sequence or multimodal representation learning.",
    "anatomy": [
      "Token or patch embeddings and position information",
      "Query, key and value projections plus other trainable weights",
      "Contextual representations or token predictions"
    ],
    "outcomes": [
      "Explain the distinct roles of queries, keys and values.",
      "Calculate a two-key softmax-weighted mixture.",
      "Read a causal attention matrix and identify masked positions.",
      "Distinguish encoder, decoder and encoder–decoder models."
    ],
    "vocab": [
      [
        "Token",
        "A unit of text or other discretised input."
      ],
      [
        "Embedding",
        "A vector representing a token or observation."
      ],
      [
        "Attention",
        "A weighted combination of values using query–key scores."
      ],
      [
        "Causal mask",
        "A constraint preventing attention to later positions."
      ],
      [
        "Multi-head attention",
        "Parallel learned attention projections."
      ]
    ],
    "builds": [
      "neural-networks",
      "neural-sequences",
      "linear-algebra"
    ],
    "next": [
      "representation-learning",
      "foundation-models",
      "knowledge-grounded-ai"
    ],
    "question": "In causal attention at position three, may the model use information at position four?",
    "answer": "No. Future positions are masked before the softmax. This prevents information unavailable at the current prediction position from entering that attention calculation."
  },
  "representation-learning": {
    "idea": "Create useful features using learning targets drawn from the observations themselves, such as reconstruction, masked prediction or agreement between related views.",
    "uses": "Learning from unlabelled images and text, feature reuse and dimensionality reduction.",
    "anatomy": [
      "Unlabelled observations, corrupted inputs or paired views",
      "An encoder and task-specific reconstruction or contrastive objective",
      "Embeddings, reconstructions or predictions of hidden content"
    ],
    "outcomes": [
      "Explain how observations supply self-supervised targets.",
      "Distinguish bottleneck reconstruction from contrastive learning.",
      "Calculate cosine similarity and interpret contrastive scores.",
      "Evaluate a representation using a frozen downstream probe."
    ],
    "vocab": [
      [
        "Encoder",
        "A transformation mapping input to a representation."
      ],
      [
        "Bottleneck",
        "A restricted intermediate code."
      ],
      [
        "Positive pair",
        "Two related views treated as matching by an objective."
      ],
      [
        "Masking",
        "Hiding part of an input to create a prediction target."
      ],
      [
        "Collapse",
        "A trivial representation that loses distinctions among examples."
      ]
    ],
    "builds": [
      "dimensionality-reduction",
      "neural-networks",
      "transformers"
    ],
    "next": [
      "generative-models",
      "foundation-models"
    ],
    "question": "Can perfect reconstruction of training inputs guarantee a useful classification representation?",
    "answer": "No. A model can copy or retain irrelevant variation. A downstream evaluation on unseen observations measures whether the representation is useful for the target task."
  },
  "knowledge-graphs": {
    "idea": "Represent facts as entities linked by typed relationships. Logical queries and rules work with explicit facts; graph neural networks and embeddings learn from structure to score or predict relationships.",
    "uses": "Semantic data integration, scientific knowledge representation and relationship discovery.",
    "anatomy": [
      "Typed triples, graph structure, node features and optional labels",
      "Logical consequences or learned relational embeddings and transformations",
      "Query answers, node or graph predictions, ranked candidate links"
    ],
    "outcomes": [
      "Write a typed triple and follow a multi-hop query.",
      "Distinguish asserted, inferred and statistically predicted relationships.",
      "Calculate a simple message-passing update.",
      "Explain why knowledge graph completion needs careful negative sampling and evaluation."
    ],
    "vocab": [
      [
        "Triple",
        "A subject, predicate and object expressing a relationship."
      ],
      [
        "Ontology",
        "A vocabulary and axioms defining classes and properties."
      ],
      [
        "SPARQL",
        "A query language for RDF graphs."
      ],
      [
        "Message passing",
        "Combining node features with neighbouring features."
      ],
      [
        "Link prediction",
        "Scoring possible missing graph edges."
      ]
    ],
    "builds": [
      "graph-learning",
      "discrete-mathematics",
      "neural-networks"
    ],
    "next": [
      "knowledge-grounded-ai"
    ],
    "question": "Does a high predicted link score entail that the relationship is true?",
    "answer": "No. A learned score is evidence of model compatibility, not logical entailment. Verification requires appropriate source evidence or valid premises."
  },
  "generative-models": {
    "idea": "Learn how observations vary, so that samples can be generated from a source of randomness. Different models use adversarial learning, latent variables, invertible transforms or learned denoising.",
    "uses": "Synthetic data experiments, image generation, simulation and probabilistic modelling.",
    "anatomy": [
      "Training observations, random noise and optional conditions",
      "A generator, density transform, latent model or noise predictor",
      "New samples or a model of the observation distribution"
    ],
    "outcomes": [
      "Distinguish a sampling model from a classifier.",
      "Explain generator and discriminator roles in GANs.",
      "Describe latent sampling in a VAE and reversible normalising flows.",
      "Explain forward noise and learned reverse diffusion."
    ],
    "vocab": [
      [
        "Latent variable",
        "An unobserved quantity representing variation."
      ],
      [
        "Prior",
        "A distribution from which latent values can be sampled."
      ],
      [
        "GAN",
        "A model trained using generator–discriminator competition."
      ],
      [
        "VAE",
        "A probabilistic latent-variable model with approximate inference."
      ],
      [
        "Diffusion",
        "A corruption process and learned reverse generative process."
      ]
    ],
    "builds": [
      "probability",
      "neural-networks",
      "representation-learning"
    ],
    "next": [
      "foundation-models",
      "knowledge-grounded-ai"
    ],
    "question": "Why can realistic samples from a generator still fail to represent the training distribution?",
    "answer": "They may cover only some modes, memorise examples or distort frequencies. Diversity and independent distributional evaluation are needed as well as visual plausibility."
  },
  "foundation-models": {
    "idea": "Reuse features learned on a source task instead of starting from scratch. Freeze, fine-tune or adapt parameters and evaluate whether transfer helps the new task.",
    "uses": "Adapting language and image models, small labelled datasets and domain-specific tasks.",
    "anatomy": [
      "Pretrained model, new task and target examples",
      "A fitted head, updated base parameters or low-rank adapters",
      "An adapted predictor for the target task"
    ],
    "outcomes": [
      "Distinguish pretraining from target-task adaptation.",
      "Compare frozen features, fine-tuning and training from scratch.",
      "Calculate the parameter count of a low-rank adapter.",
      "Recognise negative transfer and evaluate with matched target splits."
    ],
    "vocab": [
      [
        "Pretraining",
        "Learning reusable parameters on a source objective."
      ],
      [
        "Frozen weights",
        "Parameters not updated during adaptation."
      ],
      [
        "Fine-tuning",
        "Updating pretrained parameters for a new task."
      ],
      [
        "LoRA",
        "A learned low-rank update to a frozen weight matrix."
      ],
      [
        "Negative transfer",
        "Worse target performance due to source-based adaptation."
      ]
    ],
    "builds": [
      "neural-networks",
      "representation-learning",
      "transformers"
    ],
    "next": [
      "knowledge-grounded-ai",
      "model-comparison"
    ],
    "question": "Why might training fewer parameters not reduce total model memory or inference cost?",
    "answer": "The frozen base weights still exist and are used for inference. Parameter-efficient adaptation primarily reduces the number of parameters updated during training."
  },
  "knowledge-grounded-ai": {
    "idea": "Language models predict continuations. Retrieval can supply relevant external evidence, but claims still need checking and missing evidence calls for uncertainty.",
    "uses": "Document question answering, scientific knowledge retrieval and evidence-grounded assistants.",
    "anatomy": [
      "A prompt, a trained language model and optional source records",
      "Token probabilities, retrieval results and evidence checks",
      "Generated text, supported answers or abstention"
    ],
    "outcomes": [
      "Explain next-token probabilities and sampling.",
      "Distinguish lexical, vector and graph retrieval.",
      "Trace a two-hop evidence path and cite its sources.",
      "Separate fluent text from supported claims and recognise hallucinations."
    ],
    "vocab": [
      [
        "Logit",
        "An unnormalised score used to compute token probabilities."
      ],
      [
        "RAG",
        "Retrieval-augmented generation using external context."
      ],
      [
        "GraphRAG",
        "Graph-based retrieval used to support generation."
      ],
      [
        "Grounding",
        "Support for a claim in relevant evidence."
      ],
      [
        "Abstention",
        "Withholding a claim that cannot be justified."
      ]
    ],
    "builds": [
      "transformers",
      "knowledge-graphs",
      "foundation-models"
    ],
    "next": [
      "data-ethics-privacy",
      "model-comparison"
    ],
    "question": "If a graph contains the museum exhibiting a painting but not the city of that museum, can retrieval establish the city?",
    "answer": "No. The second relationship is missing. A system should report that the available evidence does not establish the city rather than invent it."
  },
  "optimisation": {
    "examples": [
      ["landscape","Move down a slope"],
      ["evolution-lab","Match 24 switches"],
      ["routes","Plan a round trip"],
      ["tuning","Choose K"]
    ],
    "tutorial": "tutorials/optimisation.pdf",
    "idea": "Search for a candidate that improves an objective. Use local gradients, stochastic exploration, population-based search or a surrogate model depending on the problem.",
    "uses": "Fitting models, planning routes, engineering design and hyperparameter selection.",
    "anatomy": [
      "Candidate solutions, objective, constraints and search budget",
      "Updated candidates, search distributions or a surrogate model",
      "A good feasible solution and a record of search performance"
    ],
    "outcomes": [
      "Explain objective functions and feasible solutions.",
      "Compare gradient, random, evolutionary and model-based search.",
      "Describe the exploration–exploitation trade-off.",
      "Compare algorithms under matched evaluation budgets."
    ],
    "vocab": [
      [
        "Objective",
        "A numerical criterion to minimise or maximise."
      ],
      [
        "Gradient",
        "The local direction of change of a differentiable objective."
      ],
      [
        "Exploration",
        "Testing less-known candidate regions."
      ],
      [
        "Exploitation",
        "Improving or using promising candidates."
      ],
      [
        "Surrogate",
        "An approximate model of an expensive objective."
      ]
    ],
    "builds": [
      "mathematical-optimisation",
      "calculus-odes"
    ],
    "next": [
      "reinforcement-learning",
      "model-comparison"
    ],
    "question": "Why is it unfair to compare two search methods only by iteration count when one evaluates many more candidates per iteration?",
    "answer": "An iteration may have different computational costs. Use comparable objective-evaluation budgets or measured time and account for solution quality."
  },
  "reinforcement-learning": {
    "idea": "An agent learns which actions to take from rewards and experience. Good decisions balance immediate rewards, later consequences and exploration.",
    "uses": "Control, robotics, sequential decisions and simulated resource allocation.",
    "anatomy": [
      "States or observations, actions, transitions and rewards",
      "A policy, value function or both",
      "Actions and expected cumulative reward"
    ],
    "outcomes": [
      "Explain the agent–environment feedback loop.",
      "Calculate a discounted return for a short sequence.",
      "Distinguish exploration, exploitation and value updates.",
      "Recognise reward misspecification and evaluate a policy on new experience."
    ],
    "vocab": [
      [
        "Policy",
        "A rule or distribution for choosing actions."
      ],
      [
        "Reward",
        "A scalar signal supplied by the environment."
      ],
      [
        "Return",
        "The accumulated, often discounted, future reward."
      ],
      [
        "Value",
        "Expected return under specified state or action conditions."
      ],
      [
        "Discount factor",
        "A weight reducing the importance of distant rewards."
      ]
    ],
    "builds": [
      "optimisation",
      "probability",
      "time-series"
    ],
    "next": [
      "data-ethics-privacy",
      "model-comparison"
    ],
    "question": "If an agent maximises a numerical reward, must it accomplish the intended real-world goal?",
    "answer": "No. The reward may be an imperfect proxy; the agent can exploit it or fail under distribution shift. Evaluate actual outcomes and constraints."
  },
  "data-ethics-privacy": {
    "examples": [["eth-fairness", "Compare mistakes"], ["eth-interpret", "Explain a score"], ["eth-stress", "Test a delay"], ["eth-audit", "Allocate reviews"]],
    "tutorial": "tutorials/responsible-ai.pdf",
    "idea": "A useful prediction is not the whole decision. Assess who benefits or is harmed, how data are protected and what oversight is needed as well as predictive performance.",
    "uses": "Responsible deployment, fairness audits, privacy-conscious data analysis and human oversight.",
    "anatomy": [
      "Data, predictions, affected groups and decision context",
      "Audits, assumptions, privacy and fairness criteria rather than a single universal model",
      "Documented trade-offs, safeguards and evaluation findings"
    ],
    "outcomes": [
      "Explain why equal accuracy can conceal unequal errors.",
      "Distinguish de-identification from a formal privacy guarantee.",
      "Recognise conflicts between fairness criteria under different base rates.",
      "Design a responsible evaluation and oversight process."
    ],
    "vocab": [
      [
        "Fairness metric",
        "A specified comparison of outcomes or errors across groups."
      ],
      [
        "Differential privacy",
        "A formal bound on how much one person's data can change output probabilities."
      ],
      [
        "Federated learning",
        "Training across data holders without centralising raw data."
      ],
      [
        "Oversight",
        "Human and organisational review of system decisions."
      ]
    ],
    "builds": [
      "classification-evaluation",
      "causal-inference"
    ],
    "next": [
      "model-comparison"
    ],
    "question": "Can a system be fair and privacy-safe solely because its overall accuracy is high?",
    "answer": "No. Accuracy does not measure subgroup harms, data disclosure, suitability or accountability. These require separate evidence and safeguards."
  },
  "model-comparison": {
    "examples": [["comparison", "Compare models"], ["research-sweeps", "Check stability"]],
    "tutorial": "tutorials/model-comparison.pdf",
    "idea": "Scientific machine learning is an experimental discipline. Form a hypothesis, compare methods under controlled conditions, examine errors and uncertainty, and defend a conclusion using reproducible evidence.",
    "uses": "Model selection, robustness and representation studies, unsupervised investigations, optimisation and reproducible scientific reports.",
    "anatomy": [
      "Public data, a research question, candidate methods and evaluation rules",
      "Controlled pipelines, training-only fitting, validation comparisons and recorded settings",
      "Computed evidence, a justified conclusion and a reproducible research record"
    ],
    "outcomes": [
      "Design a fair one-factor investigation using public benchmark data.",
      "Compare supervised models, representations, clusters and search methods using task-appropriate metrics.",
      "Distinguish synthetic robustness evidence, repeated validation and an independent final evaluation.",
      "Document hypotheses, seeds, settings, numerical results, limitations and conclusions."
    ],
    "vocab": [
      [
        "Controlled comparison",
        "An investigation that varies one factor while holding other design choices fixed."
      ],
      [
        "Pipeline",
        "A sequence of fitted preprocessing and model steps."
      ],
      [
        "Validation",
        "Evaluation used to choose models or configurations."
      ],
      [
        "Reproducibility",
        "Recording enough data, settings and methods to repeat an investigation."
      ],
      [
        "Held-out test",
        "Data reserved for final assessment rather than model selection."
      ]
    ],
    "builds": [
      "data-splitting",
      "classification-evaluation",
      "regularisation",
      "clustering",
      "dimensionality-reduction",
      "optimisation",
      "data-ethics-privacy"
    ],
    "next": [],
    "question": "Why is the highest validation score not enough to establish that a model is scientifically superior?",
    "answer": "Validation scores depend on the data, metric, sampling, pipeline and search budget. Repeated comparison can overfit validation. Consider variability, costs, failure modes and limitations, then use fresh independent evidence for a final claim."
  }
};
if(typeof module==='object'&&module.exports)module.exports=data;else root.MLToolsGlance=data;
})(typeof globalThis!=='undefined'?globalThis:this);
