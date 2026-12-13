class DailyStrategy {
  selectStudies(studies, date) {
    return studies.filter(
      (study) => study.date === date
    );
  }
}

class MonthlyStrategy {
  selectStudies(studies, date) {
    return studies.filter(
      (study) => study.date.startsWith(date.slice(0, 7))
    );
  }
}

class ProgressCalculator {
  constructor(strategy) {
    this.strategy = strategy;
  }

  calculate(studies, completedStudies, date) {
    const totalCount = this.strategy.selectStudies(
      studies,
      date
    ).length;

    const completedCount = this.strategy.selectStudies(
      completedStudies,
      date
    ).length;

    const progressRate = totalCount === 0
      ? 0
      : Math.round((completedCount / totalCount) * 100);

    return {
      totalCount,
      completedCount,
      progressRate
    };
  }
}

export {
  DailyStrategy,
  MonthlyStrategy,
  ProgressCalculator
};