/*
  Google Crawler 1.0 generated from template.

  This is a minimal lexical model source that uses a tab delimited wordlist.
  See documentation online at https://help.keyman.com/developer/ for
  additional parameters.
*/


const source: LexicalModelSource = {
  format: 'trie-1.0',
  sources: ['wordlist.tsv'],
  wordBreaker: function (str) {
    const whitespaceRegex = /\s|\u200b|\n|\r/;
    const tokens = str.split(whitespaceRegex);

    for(let i=0; i < tokens.length; i++) {
      const token = tokens[i];
      if(token.length == 0) {
        tokens.splice(i, 1);
        i--;
        continue;
      } else if(token.length == 1 && whitespaceRegex.test(token)) {
        tokens.splice(i, 1);
        i--;
        continue;
      }

      // Certain punctuation marks should be considered a separate token from the word they're next to.
      const punctuationMarks = ['«', '»', '$', '#' /* add extras here */];
      const punctSplitIndices = [];

      // Find if and where each mark exists within the token
      for(let i = 0; i < punctuationMarks.length; i++) {
        const split = token.indexOf(punctuationMarks[i]);
        if(split >= 0) {
          punctSplitIndices.push(split);
        }
      }

      // Sort and pick the earliest mark's location.  If none exists, use -1.
      punctSplitIndices.sort();
      const splitPoint = punctSplitIndices[0] === undefined ? -1 : punctSplitIndices[0];

      if(splitPoint > -1) {
        const left = token.substring(0, splitPoint);  // (0, -1) => ''
        const punct = token.substring(splitPoint, splitPoint+1);
        const right = token.substring(splitPoint+1);  // Starting past the end of the string => ''

        if(left) {
          tokens.splice(i++, 0, left);
        }
        tokens.splice(i++, 1, punct);
        if(right) {
          tokens.splice(i, 0, right);
        }
        // Ensure that the next iteration puts `i` immediately after the punctuation token... even if
        // there was a `right` portion, as it may have extra marks that also need to be spun off.
        i--;
      }
    }

    let emptyToken = {
      left: str.length,
      start: str.length,
      right: str.length,
      end: str.length,
      length: 0,
      text: ''
    };

    let latestIndex = 0;
    const finalizedTokens = tokens.map(function(token, index) {
      // Make sure we properly place a new end-of-context token;
      // indexOf doesn't do this well by default.
      if(token == '' && index == tokens.length - 1) {
        return emptyToken;
      }

      // Find the first occurrence of the word that appears after the end of
      // the last word we checked.
      const start = str.indexOf(token, latestIndex);
      latestIndex = start + token.length;
      return {
        left: start,
        start: start,
        right: start + token.length,
        end: start + token.length,
        length: token.length,
        text: token
      }
    });

    // If a new word should be starting at the current caret position,
    // create an empty '' token to indicate this.
    let tailToken = finalizedTokens[finalizedTokens.length - 1];
    if(!tailToken || tailToken.end != str.length) {
      finalizedTokens.push(emptyToken);
    }

    return finalizedTokens;
  },
  punctuation: {
    insertAfterWord: "\u200B"
  }
};
export default source;
