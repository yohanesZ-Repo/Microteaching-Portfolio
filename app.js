/* DAVIER'S TEACHING WRAPPED — FALL 2026
   Replace the empty URLs below with Google Drive preview URLs, YouTube embed URLs,
   or other embeddable links. Add image paths to the media object when ready.
*/
const embeds = {
  philosophyEssay: 'https://docs.google.com/document/d/1YHhDIXsCvTnSPxLvw-EM8zlgvfrY80jTdn8UC6nPcKI/edit?usp=sharing', // Google Docs: File > Share > Publish to web, or use /document/d/FILE_ID/preview
  sepReport: 'https://docs.google.com/document/d/1myr7VYAKgbNglI4eTrDADrmA0Mm_lb3jnlp7Gg3clkQ/edit?usp=sharing',
  sepSupporting: '',
  unitPlan: '',
  lessonPlan: 'https://docs.google.com/document/d/13R82f7NSDPDucCWpreRLQC9SQOL7DzcBHLL235QhZOg/edit?usp=sharing',
  teachingVideo: '', 
  peerAssessment: ''
};

const media = {
  'author-photo': 'assets/author.png',
  'integration-visual': 'assets/integration-note.png',
  'integration-evidence': 'assets/discussion.png',
  'montessori-image': 'assets/maria-montesori.png',
  'freire-image': 'assets/paulo-freir.png',
  teacherOne: 'assets/michelle.png',
  teacherTwo: 'assets/davi-unserious.png',
  teacherThree: 'assets/nica.png',
  demoPhotoOne: 'assets/demo-teaching1.jpeg',
  demoPhotoTwo: 'assets/demo-teaching2.jpeg',
  demoPhotoThree: 'assets/demo-teaching3.jpeg',
  demoPhotoFour: 'assets/demo-teaching4.jpeg',
  peerPhoto: 'assets/peace.png',
  sepPhotoOne: 'assets/SEP-1.JPG',   
  sepPhotoTwo: 'assets/SEP-2.jpg',
  sepPhotoThree: 'assets/SEP-3.jpg',
  sepPhotoFour: 'assets/SEP-4.jpeg',
  thankYouPhoto: 'assets/thank-you.png',
  mentorPhoto: 'assets/mentor-picture.png',
  sepProofPhoto: 'assets/sep-proof.jpeg',
  sepProofEvidence: 'assets/sep-proof2.jpeg',
  calbinPhoto: 'assets/colbin.jpeg',
  ProofMicroteaching:'assets/proof.jpeg'
};

const pages = ['home','integration-journey','philosophy','sep-report','unit-plan','lesson-plan','teaching-demo','peer-assessment','reflection','thank-you'];
const nav = document.getElementById('site-nav');
const menuToggle = document.getElementById('menu-toggle');

function applyEmbeds(){
  document.querySelectorAll('[data-embed]').forEach(frame=>{
    const key=frame.dataset.embed;
    const url=embeds[key];
    if(url){frame.src=url;frame.parentElement.classList.add('has-embed');}
  });
  document.querySelectorAll('[data-open]').forEach(link=>{
    const url=embeds[link.dataset.open];
    if(url){link.href=url;link.hidden=false;}else{link.hidden=true;}
  });
}

function applyMedia(){
  document.querySelectorAll('[data-media]').forEach(slot=>{
    const key=slot.dataset.media;
    const src=media[key];
    if(src){
      slot.style.backgroundImage=`linear-gradient(rgba(17,19,18,.08),rgba(17,19,18,.18)),url("${src}")`;
      slot.style.backgroundSize='cover';
      slot.style.backgroundPosition='center';
      slot.innerHTML='';
      slot.setAttribute('role','img');
      slot.setAttribute('aria-label',key.replaceAll('-',' '));
    }
  });
}

function closeMenu(){nav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');}
function render(){
  const requested=(location.hash||'#home').slice(1);
  const current=pages.includes(requested)?requested:'home';
  document.querySelectorAll('[data-page]').forEach(page=>page.classList.toggle('active',page.dataset.page===current));
  document.querySelectorAll('[data-route]').forEach(link=>{
    const active=link.dataset.route===current;
    link.classList.toggle('active',active);
    if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
  });
  closeMenu();
  window.scrollTo({top:0,behavior:'instant'});
  document.getElementById('main-content').focus({preventScroll:true});
}

menuToggle.addEventListener('click',()=>{
  const open=!nav.classList.contains('open');
  nav.classList.toggle('open',open);
  menuToggle.setAttribute('aria-expanded',String(open));
});
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
window.addEventListener('hashchange',render);
applyEmbeds();
applyMedia();
render();
