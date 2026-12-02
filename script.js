$(function(){
    const rzedy = 8;
    const miejsca = 10;
    const litery = "ABCDEFGH";
    const procent_zajetych = 0.2;

    const godziny = {
        f1: ["14:00", "17:30", "20:00"],
        f2: ["15:00", "18:00", "21:00"],
        f3: ["16:00", "19:00", "22:00"]
    };

    const salaDiv = document.getElementById("sala");
    const podsumowanieDiv = document.getElementById("podsumowanie");
    const widokFilmow = document.getElementById("widok-filmow");
    const widokGodzin = document.getElementById("widok-godzin");
    const widokSali = document.getElementById("widok-sali");
    const godzinyDiv = document.getElementById("godziny");
    const tytulFilmu = document.getElementById("tytulFilmu");
    const tytulSeansu = document.getElementById("tytulSeansu");

    //Osobna sala dla każdego seansu (film + godzina)
    const sale = {};

    function losujSale(){
        const razem = rzedy * miejsca;
        const liczbaZajetych = Math.round(razem * procent_zajetych);
        const indeksy = [];
        for(let i = 0; i < razem; i++){
            indeksy.push(i);
        }

        //Tasowanie sali
        for(let i = indeksy.length - 1; i > 0; i--){
            const j = Math.floor(Math.random() * (i + 1));
            const temp = indeksy[i];
            indeksy[i] = indeksy[j];
            indeksy[j] = temp;
        }

        const zajete = indeksy.slice(0, liczbaZajetych);
        const sala = [];
        for(let r = 0; r < rzedy; r++){
            sala[r] = [];
            for(let m = 0; m < miejsca; m++){
                sala[r][m] = zajete.includes(r * miejsca + m) ? "zajete" : "wolne";
            }
        }
        return sala;
    }

    function Miejsca(status){
        const baza = "btn btn-sm w-100 ";
        if(status === "zajete") return baza + "btn-secondary";
        if(status === "wybrane") return baza + "btn-primary";
        return baza + "btn-outline-success";
    }

    function aktualizujPodsumowanie(idFilmu){
        const stan = sale[idFilmu];
        const wybrane = [];
        for(let r = 0; r < rzedy; r++){
            for(let m = 0; m < miejsca; m++){
                if(stan[r][m] === "wybrane"){
                    wybrane.push(litery[r] + (m + 1));
                }
            }
        }
        podsumowanieDiv.textContent = wybrane.length
            ? "Wybrane miejsca (" + wybrane.length + "): " + wybrane.join(", ")
            : "Nie wybrano jeszcze żadnego miejsca.";
    }

    function rysujSale(idFilmu){
        const stan = sale[idFilmu];
        salaDiv.innerHTML = "";

        for(let r = 0; r < rzedy; r++){
            const rzad = document.createElement("div");
            rzad.className = "row g-1 mb-1 align-items-center";

            const literaLewa = document.createElement("div");
            literaLewa.className = "col-1 text-center fw-bold";
            literaLewa.textContent = litery[r];
            rzad.appendChild(literaLewa);

            for(let m = 0; m < miejsca; m++){
                const kolumna = document.createElement("div");
                kolumna.className = "col";
                if(m === miejsca / 2 - 1){
                    kolumna.classList.add("me-3");
                }

                const btn = document.createElement("button");
                btn.type = "button";
                btn.textContent = m + 1;
                btn.title = litery[r] + (m + 1);
                btn.className = Miejsca(stan[r][m]);

                if(stan[r][m] === "zajete"){
                    btn.disabled = true;
                }else{
                    btn.addEventListener("click", function(){
                        stan[r][m] = stan[r][m] === "wybrane" ? "wolne" : "wybrane";
                        btn.className = Miejsca(stan[r][m]);
                        aktualizujPodsumowanie(idFilmu);
                    });
                }

                kolumna.appendChild(btn);
                rzad.appendChild(kolumna);
            }

            const literaPrawa = document.createElement("div");
            literaPrawa.className = "col-1 text-center fw-bold";
            literaPrawa.textContent = litery[r];
            rzad.appendChild(literaPrawa);

            salaDiv.appendChild(rzad);
        }

        aktualizujPodsumowanie(idFilmu);
    }

    function pokazGodziny(idFilmu, tytul){
        tytulFilmu.textContent = tytul;
        godzinyDiv.innerHTML = "";

        for(let i = 0; i < godziny[idFilmu].length; i++){
            const godzina = godziny[idFilmu][i];
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "btn btn-outline-primary btn-lg";
            btn.textContent = godzina;
            btn.addEventListener("click", function(){
                pokazSeans(idFilmu + "-" + godzina, tytul + " – " + godzina);
            });
            godzinyDiv.appendChild(btn);
        }

        widokFilmow.classList.add("d-none");
        widokSali.classList.add("d-none");
        widokGodzin.classList.remove("d-none");
    }

    function pokazSeans(idSeansu, opis){
        if(!sale[idSeansu]){
            sale[idSeansu] = losujSale();
        }

        tytulSeansu.textContent = opis;
        rysujSale(idSeansu);

        widokGodzin.classList.add("d-none");
        widokSali.classList.remove("d-none");
    }

    const przyciskiFilmow = document.querySelectorAll(".wybierz-godzine");
    for(let i = 0; i < przyciskiFilmow.length; i++){
        przyciskiFilmow[i].addEventListener("click", function(e){
            e.preventDefault();
            const idFilmu = this.getAttribute("data-film");
            const tytul = this.closest(".card").querySelector(".card-title").textContent;
            pokazGodziny(idFilmu, tytul);
        });
    }

    document.getElementById("wrocDoFilmow").addEventListener("click", function(){
        widokGodzin.classList.add("d-none");
        widokFilmow.classList.remove("d-none");
    });

    document.getElementById("wrocDoGodzin").addEventListener("click", function(){
        widokSali.classList.add("d-none");
        widokGodzin.classList.remove("d-none");
    });
})