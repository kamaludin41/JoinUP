# JoinUP

## 1. Projektin esittely

JoinUP on verkkosovellus, joka auttaa opiskelijoita ja nuoria aikuisia löytämään kiinnostavia tapahtumia ja osallistumaan niihin.

### Sovelluksen tärkeimmät toiminnallisuudet

- Tulevien tapahtumien näyttäminen.
- Tapahtumien tietojen tarkastelu ja etsiminen.
- Uusien tapahtumien luominen.
- Tapahtumiin ilmoittautuminen ja ilmoittautumisen peruuttaminen.
- Omien ilmoittautumisten tarkastelu.
- Oman tapahtuman muokkaaminen ja poistaminen.
- Tapahtumien osallistujamäärän näyttäminen.
- Käyttäjätilin luominen ja kirjautuminen.
- Oman profiilin tietojen ja salasanan muuttaminen.

### Projektiryhmän jäsenet

- Ranjit 
- Kamal
- Renato

**GitHub-repository:**  
https://github.com/kamaludin41/JoinUP

**Julkaistu sovellus:**  
Sovellusta ei ole vielä julkaistu verkossa. Sitä käytetään tällä hetkellä paikallisesti omalla tietokoneella.

## 2. Käytetyt teknologiat

- **React:** Käyttöliittymän rakentaminen.
- **JavaScript:** Sovelluksen toiminnallisuus.
- **Vite:** Frontendin kehittäminen ja käynnistäminen.
- **Node.js:** Backendin suorittaminen.
- **Express:** Backendin ja API-rajapintojen toteuttaminen.
- **JSON:** Käyttäjien, tapahtumien ja ilmoittautumisten tietojen tallentaminen.
- **JWT:** Käyttäjien tunnistaminen kirjautumisen yhteydessä.
- **Git ja GitHub:** Koodin versionhallinta ja ryhmätyö.

## 3. Asennus ja käynnistäminen

### Tarvittavat ohjelmistot

Tietokoneella pitää olla asennettuna:

- Node.js
- npm
- Git

### Projektin lataaminen

Avaa terminaali ja suorita:

```bash
git clone https://github.com/kamaludin41/JoinUP.git
cd JoinUP
```

### Backendin käynnistäminen

Avaa ensimmäinen terminaali ja suorita:

```bash
cd backend
npm install
npm start
```

Backend käyttää porttia 3001.

### Frontendin käynnistäminen

Avaa toinen terminaali projektin kansiossa ja suorita:

```bash
cd frontend
npm install
npm run dev
```

Avaa selaimessa Viten ilmoittama osoite, yleensä:

http://localhost:5173

Frontend ja backend pitää käynnistää erikseen.

## 4. Sovelluksen rakenne

JoinUP koostuu kahdesta pääosasta: frontendistä ja backendistä.

### Frontend

Frontend on toteutettu Reactilla. Se sisältää käyttöliittymän, tapahtumien näyttämisen, hakutoiminnon ja käyttäjän eri toiminnot.

### Backend

Backend on toteutettu Node.js:llä ja Expressillä. Se käsittelee frontendin lähettämät pyynnöt ja vastaa sovelluksen tietojen käsittelystä.

### Tietojen tallentaminen

Sovellus käyttää JSON-tiedostoja tietojen tallentamiseen.

Backendin `data`-kansiossa ovat seuraavat tiedostot:

- `events.json` – Tapahtumien tiedot.
- `users.json` – Käyttäjien tiedot.
- `registrations.json` – Ilmoittautumisten tiedot.

Tapahtumien kuvat tallennetaan backendin `uploads`-kansioon.

### Sovelluksen toimintaketju

1. Käyttäjä käyttää sovellusta selaimessa.
2. Frontend lähettää pyynnön backendille.
3. Backend käsittelee pyynnön.
4. Backend hakee tai tallentaa tietoja JSON-tiedostoihin.
5. Backend palauttaa vastauksen frontendille.
6. Frontend näyttää tiedot käyttäjälle.


## 5. Backendin API-rajapinnat

## 5. Backendin API-rajapinnat

Frontend ja backend kommunikoivat API-rajapintojen avulla. Frontend lähettää pyyntöjä backendille, joka käsittelee ne ja palauttaa vastauksen JSON-muodossa.

Backendissä on yhteensä 16 API-reittiä:

| Nro | HTTP-metodi | API-reitti | Tarkoitus |
|---|---|---|---|
| 1 | POST | `/api/auth/register` | Uuden käyttäjän rekisteröinti |
| 2 | POST | `/api/auth/login` | Käyttäjän kirjautuminen |
| 3 | GET | `/api/users` | Kaikkien käyttäjien hakeminen |
| 4 | GET | `/api/registrations` | Kaikkien ilmoittautumisten hakeminen |
| 5 | GET | `/api/my-registrations` | Kirjautuneen käyttäjän ilmoittautumisten hakeminen |
| 6 | GET | `/api/events` | Tulevien tapahtumien hakeminen |
| 7 | GET | `/api/events/:category` | Tapahtumien hakeminen kategorian mukaan |
| 8 | GET | `/api/auth/me` | Kirjautuneen käyttäjän tietojen hakeminen |
| 9 | POST | `/api/events` | Uuden tapahtuman luominen |
| 10 | PUT | `/api/events/:id` | Tapahtuman muokkaaminen |
| 11 | DELETE | `/api/events/:id` | Tapahtuman poistaminen |
| 12 | GET | `/api/events/:id/registration` | Tapahtumaan ilmoittautumisen tarkistaminen |
| 13 | POST | `/api/events/:id/register` | Tapahtumaan ilmoittautuminen |
| 14 | DELETE | `/api/events/:id/register` | Tapahtumasta ilmoittautumisen peruuttaminen |
| 15 | PUT | `/api/users/:id` | Käyttäjän omien tietojen päivittäminen |
| 16 | POST | `/api/auth/change-password` | Salasanan vaihtaminen |

Osa API-reiteistä vaatii kirjautumisen. Kirjautuminen tarkistetaan JWT-tokenin avulla. Backend tarkistaa myös käyttäjän oikeudet esimerkiksi tapahtuman muokkaamisen ja poistamisen yhteydessä.

## 6. Tärkeät tekniset ratkaisut

### Kirjautuminen ja tietoturva

Käyttäjä voi luoda oman käyttäjätilin ja kirjautua sovellukseen.

Kirjautumisessa käytetään JWT-tokenia käyttäjän tunnistamiseen. Salasanat suojataan scrypt-menetelmällä ennen tallentamista.

Vain tapahtuman luoja voi muokata tai poistaa oman tapahtumansa.

Sovellus käyttää ympäristömuuttujia salaisten tietojen käsittelyyn. Salaisia tunnuksia ei tallenneta GitHubiin.

### Tapahtumien ja ilmoittautumisten käsittely

Tapahtumien tiedot tallennetaan `events.json`-tiedostoon. Käyttäjien tiedot tallennetaan `users.json`-tiedostoon ja ilmoittautumiset `registrations.json`-tiedostoon.

Näiden tietojen avulla sovellus pystyy näyttämään tapahtumat ja käyttäjän omat ilmoittautumiset.

## 7. Käyttöohje

### Rekisteröityminen ja kirjautuminen

1. Avaa JoinUP selaimessa.
2. Valitse rekisteröityminen.
3. Täytä tarvittavat käyttäjätiedot.
4. Luo käyttäjätili.
5. Kirjaudu sisään omilla tunnuksillasi.

### Tapahtumien etsiminen

1. Avaa etusivu tai tapahtumasivu.
2. Tutustu tuleviin tapahtumiin.
3. Käytä hakutoimintoa löytääksesi kiinnostavan tapahtuman.
4. Avaa tapahtuma nähdäksesi sen tarkemmat tiedot.

### Tapahtumaan ilmoittautuminen

1. Avaa haluamasi tapahtuma.
2. Tarkista tapahtuman tiedot.
3. Ilmoittaudu tapahtumaan.

### Oman tapahtuman luominen

1. Kirjaudu sisään.
2. Avaa tapahtuman luomissivu.
3. Täytä tapahtuman tiedot.
4. Lisää tarvittaessa tapahtuman kuva.
5. Luo tapahtuma.

### Omien ilmoittautumisten tarkastelu

1. Avaa Omat tapahtumat -sivu.
2. Tarkastele tapahtumia, joihin olet ilmoittautunut.
3. Voit peruuttaa ilmoittautumisen tarvittaessa.

### Profiilin hallinta

Käyttäjä voi muokata omia profiilitietojaan ja vaihtaa salasanansa profiilisivulla.

## 8. Julkaisun dokumentointi

JoinUP-sovellusta yritettiin julkaista Microsoft Azuressa, mutta julkaisu ei onnistunut teknisten ongelmien vuoksi.

Tällä hetkellä sovellus toimii paikallisesti omalla tietokoneella. Sitä ei ole vielä julkaistu julkiseen verkkopalveluun.

Tulevaisuudessa sovellus voidaan julkaista esimerkiksi Microsoft Azuressa. Julkaisun jälkeen dokumentaatioon lisätään sovelluksen verkko-osoite ja julkaisun käynnistämis- ja päivitysohjeet.

## GitHub

https://github.com/kamaludin41/JoinUP
