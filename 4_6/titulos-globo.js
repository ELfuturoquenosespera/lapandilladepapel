// Replace normal highlighted text only after its transparent artwork is available.
for (const sheet of ['a','b','vida']) {
 const art = new Image();
 art.onload = () => document.documentElement.classList.add(`balloon-${sheet}-ready`);
 art.src = `assets/titulos-globo-${sheet}.png`;
}
