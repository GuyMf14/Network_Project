document.addEventListener('DOMContentLoaded', ()=>{
  // אין כפתור תפריט, כך שאין Toggle. נשאיר רק טיפול בטופס הדמו.
  const form = document.getElementById('contactForm');
  if(form){
    form.addEventListener('submit', e=>{
      e.preventDefault();
      alert('נשלח בהצלחה (דמו)!');
      form.reset();
    });
  }
});
