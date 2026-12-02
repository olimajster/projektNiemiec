$(function(){
    const rzedy = 8;
    const miejsca = 10;
    const litery = "ABCDEFGH";
    const procent_zajetych = 0.2;
    const limit_miejsc = 6;

    const cena_standard = 2500;
    const cena_vip = 3500;
    const znizka = 0.3;
    const pierwszy_rzad_vip = 6;

    const godziny = {
        f1: ["10:00", "13:00", "16:00", "19:00", "22:00"],
        f2: ["09:00", "12:00", "15:00", "18:00", "21:00"],
        f3: ["12:20", "14:50", "17:20", "19:50", "21:20"],
        f4: ["08:05", "10:35", "13:05", "15:35", "17:05", "19:35", "22:05"],
        f5: ["08:10", "10:40", "13:10", "15:40", "17:10", "19:40", "22:10"],
        f6: ["11:30", "14:00", "16:30", "19:00", "21:30"]
    };

    const salaDiv = document.getElementById("sala");
    const listaDiv = document.getElementById("listaBiletow");
    const sumaSpan = document.getElementById("suma");
    const widokFilmow = document.getElementById("widok-filmow");
    const widokGodzin = document.getElementById("widok-godzin");
    const widokSali = document.getElementById("widok-sali");
    const godzinyDiv = document.getElementById("godziny");
    const tytulFilmu = document.getElementById("tytulFilmu");
    const tytulSeansu = document.getElementById("tytulSeansu");
    const alertLimit = document.getElementById("alertLimit");

    const sale = {};
    const bilety = {};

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

    function utworzBilety(){
        const typy = [];
        for(let r = 0; r < rzedy; r++){
            typy[r] = [];
            for(let m = 0; m < miejsca; m++){
                typy[r][m] = "normalny";
            }
        }
        return typy;
    }

    function liczCene(r, typ){
        const baza = r >= pierwszy_rzad_vip ? cena_vip : cena_standard;
        if(typ === "ulgowy"){
            return Math.round(baza * (1 - znizka));
        }
        return baza;
    }

    function formatujCene(grosze){
        return (grosze / 100).toFixed(2).replace(".", ",") + " zł";
    }

    function Miejsca(status){
        const baza = "btn btn-sm w-100 ";
        if(status === "zajete") return baza + "btn-secondary";
        if(status === "wybrane") return baza + "btn-primary";
        return baza + "btn-outline-success";
    }

    function liczWybrane(idFilmu){
        const stan = sale[idFilmu];
        let ile = 0;
        for(let r = 0; r < rzedy; r++){
            for(let m = 0; m < miejsca; m++){
                if(stan[r][m] === "wybrane"){
                    ile++;
                }
            }
        }
        return ile;
    }

    function aktualizujPodsumowanie(idFilmu){
        const stan = sale[idFilmu];
        const typy = bilety[idFilmu];
        listaDiv.innerHTML = "";
        let suma = 0;
        let ile = 0;

        for(let r = 0; r < rzedy; r++){
            for(let m = 0; m < miejsca; m++){
                if(stan[r][m] === "wybrane"){
                    const cena = liczCene(r, typy[r][m]);
                    suma += cena;
                    ile++;

                    const wiersz = document.createElement("div");
                    wiersz.className = "d-flex justify-content-between align-items-center mb-2";

                    const lewa = document.createElement("div");
                    lewa.className = "d-flex align-items-center gap-2";

                    const opis = document.createElement("span");
                    opis.className = "fw-semibold";
                    opis.textContent = litery[r] + (m + 1);
                    lewa.appendChild(opis);

                    if(r >= pierwszy_rzad_vip){
                        const vip = document.createElement("span");
                        vip.className = "badge text-bg-warning";
                        vip.textContent = "VIP";
                        lewa.appendChild(vip);
                    }

                    const select = document.createElement("select");
                    select.className = "form-select form-select-sm w-auto";

                    const opcjaNormalny = document.createElement("option");
                    opcjaNormalny.value = "normalny";
                    opcjaNormalny.textContent = "normalny";
                    select.appendChild(opcjaNormalny);

                    const opcjaUlgowy = document.createElement("option");
                    opcjaUlgowy.value = "ulgowy";
                    opcjaUlgowy.textContent = "ulgowy";
                    select.appendChild(opcjaUlgowy);

                    select.value = typy[r][m];
                    select.addEventListener("change", function(){
                        typy[r][m] = select.value;
                        aktualizujPodsumowanie(idFilmu);
                    });
                    lewa.appendChild(select);

                    const cenaSpan = document.createElement("span");
                    cenaSpan.textContent = formatujCene(cena);

                    wiersz.appendChild(lewa);
                    wiersz.appendChild(cenaSpan);
                    listaDiv.appendChild(wiersz);
                }
            }
        }

        if(ile === 0){
            listaDiv.textContent = "Nie wybrano jeszcze żadnego miejsca.";
        }
        sumaSpan.textContent = formatujCene(suma);
    }

    function rysujSale(idFilmu){
        const stan = sale[idFilmu];
        const typy = bilety[idFilmu];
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
                        if(stan[r][m] !== "wybrane" && liczWybrane(idFilmu) >= limit_miejsc){
                            alertLimit.classList.remove("d-none");
                            return;
                        }

                        stan[r][m] = stan[r][m] === "wybrane" ? "wolne" : "wybrane";
                        typy[r][m] = "normalny";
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
            bilety[idSeansu] = utworzBilety();
        }

        tytulSeansu.textContent = opis;
        rysujSale(idSeansu);
        alertLimit.classList.add("d-none");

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

    document.getElementById("zamknijAlert").addEventListener("click", function(){
        alertLimit.classList.add("d-none");
    });

    document.getElementById("wrocDoFilmow").addEventListener("click", function(){
        widokGodzin.classList.add("d-none");
        widokFilmow.classList.remove("d-none");
    });

    document.getElementById("wrocDoGodzin").addEventListener("click", function(){
        widokSali.classList.add("d-none");
        widokGodzin.classList.remove("d-none");
    });
})