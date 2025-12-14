(function(){
	let ui = {
		grid: document.querySelector('#grid'),
		moves: document.querySelector('#moves'),
		time: document.querySelector('#time'),
		pairs: document.querySelector('#pairs'),
		pairsSelect: document.querySelector('#pairsSelect'),
		volume: document.querySelector('#volume'),
		volumeValue: document.querySelector('#volumeValue'),
		restartButton: document.querySelector('#restartBtn'),
		overlay: document.querySelector('#overlay'),
		winText: document.querySelector('#winText'),
		playAgainButton: document.querySelector('#playAgainBtn'),
		closeButton: document.querySelector('#closeBtn'),
	};

	let icons = ["🍎","🍌","🍇","🍉","🍓","🍒","🥝","🍍","🥑","🍋","🍑","🍊","🥥","🍐","🫐","🥕","🍅","🌽","🥔","🥦","🧀","🥨","🍪","🍫","🍭","🍯","🫖","☕","🎧","🎮","🚀","⭐"];

	let sound = {

	}

	let game = {
		totalPairs: 6,
		deck: [],
		state: {
			firstTile: null,
			secondTile: null,
			isLocked: false,
			matchedPairs: 0,
			moves: 0,
			seconds: 0,
			timerId: null,
			isStarted: false,
		},
		init: function(){
			this.bindEvents();
			this.startNewGame();
		},
		bindEvents: function(){
			let self = this;

			ui.pairsSelect.addEventListener('change', function(){
				self.updatePairsFromSelect();
				self.startNewGame();
			});

			ui.restartButton.addEventListener('click', function (){
				self.startNewGame();
			});

			ui.playAgainButton.addEventListener('click', function (){
				self.startNewGame();
			});

			ui.closeButton.addEventListener('click', function (){
				self.startNewGame();
			});

			ui.grid.addEventListener('click', function(event){
				let tile = event.target.closest(".tile");
				if(tile){
					self.onTileClick(tile);
				}
			});
		},
		updatePairsFromSelect: function(){
			let value = Number(ui.pairsSelect.value);
			this.totalPairs = value;
		},
		startNewGame: function(){
			this.closeWinOverlay();
			this.resetState();
			this.buildDeck();
			this.renderBoard();
		},
		closeWinOverlay: function(){
			ui.overlay.classList.remove("is-open");
		},
		resetState: function(){
			let state = this.state;

			state.firstTile = null;
			state.secondTile = null;
			state.isLocked = false;
			state.matchedPairs = 0;
			state.moves = 0;
			state.seconds = 0;
			state.isStarted = false;

			if(state.timerId){
				clearInterval(state.timerId);
				state.timerId = null;
			}
			
			ui.moves.textContent = "0";
			ui.time.textContent = "0:00";
			ui.pairs.textContent = "0/" + this.totalPairs;
		},
		buildDeck: function(){
			let copy = icons.slice();
			copy = this.shuffleArray(copy);
			let selected = copy.slice(0, this.totalPairs);
			let doubled = selected.concat(selected);
			doubled = this.shuffleArray(doubled);
			this.deck = doubled.map(function(value, index){
				return {
					id: index,
					value: value
				};
			});
		},
		shuffleArray: function (array) {
			for (var i = array.length - 1; i > 0; i--) {
				var j = Math.floor(Math.random() * (i + 1));
				var temp = array[i];
				array[i] = array[j];
				array[j] = temp;
			}
			return array;
		},
		renderBoard: function(){
			let html = "";
			for (let i = 0; i < this.deck.length; i++) {
				html += '<button class="tile" type="button" aria-label="Картка"><div class="tile__inner"><div class="tile__face tile__front"><div class="tile__chip">?</div></div><div class="tile__face tile__back"><div class="tile__emoji"></div></div></div></button>';
			}
			ui.grid.innerHTML = html;
			this.attachDataToTiles();
		},
		attachDataToTiles: function(){
			let tiles = ui.grid.querySelectorAll(".tile");
			let emojis = ui.grid.querySelectorAll(".tile__emoji");

			for (let i = 0; i < this.deck.length; i++) {
				tiles[i].dataset.value = this.deck[i].value;
				emojis[i].textContent = this.deck[i].value;
			}
		},
		onTileClick: function(tile){
			let state = this.state;

			if(state.isLocked) return;
			if(tile.classList.contains("is-flipped")) return;
			if(!state.isStarted){
				state.isStarted = true;
				this.startTimer();
			}

			tile.classList.add("is-flipped");

			if(!state.firstTile){
				state.firstTile = tile;
				return;
			}

			state.secondTile = tile;
			state.isLocked = true;

			state.moves += 1;
			ui.moves.textContent = state.moves;

			this.checkPair();
		},
		startTimer: function(){
			let self = this;

			if(this.state.timerId) return;

			self.state.timerId = setInterval(function(){
				self.state.seconds += 1;
				ui.time.textContent = self.formatTime(self.state.seconds);
			}, 1000);
		},
		formatTime: function(seconds){
			let min = Math.floor(seconds / 60);
			let restSeconds = seconds % 60;
			return min + ":" + String(restSeconds).padStart(2, 0);
		},
		checkPair: function(){
			let state = this.state;

			if(state.firstTile.dataset.value === state.secondTile.dataset.value){
				this.handleMatch();
			}else{
				this.handleMismatch();
			}
		},
		handleMatch: function(){
			let state = this.state;

			state.firstTile.classList.add("is-matched");
			state.secondTile.classList.add("is-matched");

			state.matchedPairs += 1;
			ui.pairs.textContent = state.matchedPairs + "/" + this.totalPairs;

			this.clearSelection();

			if(state.matchedPairs === this.totalPairs){
				this.showWin();
			}
		},
		handleMismatch: function(){
			let self = this;

			setTimeout(function(){
				self.state.firstTile.classList.remove("is-flipped");
				self.state.secondTile.classList.remove("is-flipped");
				self.clearSelection();
			}, 700);
		},
		clearSelection: function(){
			this.state.firstTile = null;
			this.state.secondTile = null;
			this.state.isLocked = false;
		},
		showWin: function(){
			clearInterval(this.state.timerId);

			ui.winText.textContent = "Ходи: " + this.state.moves + ", час: " + this.formatTime(this.state.seconds);
			ui.overlay.classList.add("is-open");
		}
	}

	game.init();

})();