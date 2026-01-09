const calculateBMI = (weight, height) => {
  // weight in kg, height in cm
  const heightInMeters = height / 100;
  const bmi = weight / (heightInMeters * heightInMeters);
  
  let category = '';
  let recommendation = '';

  if (bmi < 18.5) {
    category = 'Underweight';
    recommendation = 'Consider consulting a nutritionist for a healthy weight gain plan.';
  } else if (bmi >= 18.5 && bmi < 25) {
    category = 'Normal weight';
    recommendation = 'Maintain your healthy lifestyle with balanced diet and regular exercise.';
  } else if (bmi >= 25 && bmi < 30) {
    category = 'Overweight';
    recommendation = 'Consider adopting a balanced diet and increasing physical activity.';
  } else {
    category = 'Obese';
    recommendation = 'Consult with a healthcare provider for a personalized weight management plan.';
  }

  return {
    bmi: bmi.toFixed(1),
    category,
    recommendation,
  };
};

module.exports = calculateBMI;