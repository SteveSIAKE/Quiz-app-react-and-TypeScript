function verifier() {
    var nom = document.getElementById("nom").value;
    var prenom = document.getElementById("prenom").value;
    var age = parseInt(document.getElementById("age").value);
    var sexe = document.getElementById("sexe").value;
    var classe = document.getElementById("classe").value;
    if (nom == "" || prenom == "" || sexe == "" || classe == "" || isNaN(age)) {
    alert("Veuillez remplir tous les champs");
    } else if (age < 10) {
    alert("L'âge doit être supérieur ou égal à 10");
    } else {
    alert("Inscription réussie");
    }
}
document.getElementById("inscriptionForm").addEventListener("submit", function(event) {
    event.preventDefault();
    verifier();
});
